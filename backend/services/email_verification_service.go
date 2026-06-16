package services

import (
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"os"
	"time"

	"my-go-server/config"
	"my-go-server/utils"
)

var ErrVerificationTokenInvalid = errors.New("verification token invalid")
var ErrVerificationTokenExpired = errors.New("verification token expired")
var ErrEmailAlreadyVerified = errors.New("email already verified")
var ErrVerificationResendTooSoon = errors.New("verification resend too soon")

const EmailVerificationTTL = 24 * time.Hour
const EmailVerificationResendCooldown = time.Minute

func VerifyEmail(rawToken string) error {
	tokenHash := utils.HashToken(rawToken)

	type verificationRow struct {
		TokenID        int64
		UserID         int64
		UserVerifiedAt sql.NullTime
		TokenExpiresAt time.Time
		TokenUsedAt    sql.NullTime
		TokenRevokedAt sql.NullTime
	}

	var row verificationRow
	err := config.DB.QueryRow(`
		SELECT evt.id, evt.user_id, evt.expires_at, evt.used_at, evt.revoked_at, u.email_verified_at
		FROM email_verification_tokens evt
		INNER JOIN users u ON u.id = evt.user_id
		WHERE evt.token_hash = ?
		LIMIT 1
	`, tokenHash).Scan(
		&row.TokenID,
		&row.UserID,
		&row.TokenExpiresAt,
		&row.TokenUsedAt,
		&row.TokenRevokedAt,
		&row.UserVerifiedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Printf("email verification failed: token not found")
			return ErrVerificationTokenInvalid
		}
		return err
	}

	if row.TokenUsedAt.Valid || row.TokenRevokedAt.Valid {
		log.Printf("email verification failed: token already used or revoked for user_id=%d", row.UserID)
		return ErrVerificationTokenInvalid
	}

	if row.TokenExpiresAt.UTC().Before(time.Now().UTC()) {
		log.Printf("email verification failed: token expired for user_id=%d", row.UserID)
		return ErrVerificationTokenExpired
	}

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if !row.UserVerifiedAt.Valid {
		if _, err := tx.Exec(`
			UPDATE users
			SET email_verified_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
			WHERE id = ?
		`, row.UserID); err != nil {
			return err
		}
	}

	result, err := tx.Exec(`
		UPDATE email_verification_tokens
		SET used_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
		WHERE id = ?
		  AND used_at IS NULL
		  AND revoked_at IS NULL
	`, row.TokenID)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		log.Printf("email verification failed: token reuse detected for user_id=%d", row.UserID)
		return ErrVerificationTokenInvalid
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	log.Printf("email verified successfully for user_id=%d", row.UserID)
	return nil
}

func ResendVerificationEmail(userID int64) error {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrUserNotFound
		}
		return err
	}

	if !user.IsActive {
		return ErrUserInactive
	}

	if user.EmailVerifiedAt != nil {
		log.Printf("verification resend skipped: email already verified for user_id=%d", userID)
		return ErrEmailAlreadyVerified
	}

	var resendBlocked int
	err = config.DB.QueryRow(`
		SELECT 1
		FROM email_verification_tokens
		WHERE user_id = ?
		  AND used_at IS NULL
		  AND revoked_at IS NULL
		  AND expires_at > NOW()
		  AND created_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)
		LIMIT 1
	`, userID).Scan(&resendBlocked)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return err
	}

	if err == nil && resendBlocked == 1 {
		log.Printf("verification resend throttled for user_id=%d", userID)
		return ErrVerificationResendTooSoon
	}

	rawToken, err := createEmailVerificationToken(userID)
	if err != nil {
		return err
	}

	go dispatchEmailVerificationEmail(userID, user.Email, rawToken, time.Now().UTC().Add(EmailVerificationTTL))

	log.Printf("verification resend succeeded for user_id=%d", userID)
	return nil
}

func createEmailVerificationToken(userID int64) (string, error) {
	rawToken, err := utils.GenerateRefreshToken()
	if err != nil {
		return "", err
	}

	tokenHash := utils.HashToken(rawToken)
	expiresAt := time.Now().UTC().Add(EmailVerificationTTL)

	tx, err := config.BeginTx()
	if err != nil {
		return "", err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`
		UPDATE email_verification_tokens
		SET revoked_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND used_at IS NULL
		  AND revoked_at IS NULL
		  AND expires_at > UTC_TIMESTAMP()
	`, userID); err != nil {
		return "", err
	}

	if _, err := tx.Exec(`
		INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
		VALUES (?, ?, ?)
	`, userID, tokenHash, expiresAt); err != nil {
		return "", err
	}

	if err := tx.Commit(); err != nil {
		return "", err
	}

	return rawToken, nil
}

func dispatchEmailVerificationEmail(userID int64, email, rawToken string, expiresAt time.Time) {
	payload := map[string]any{
		"user_id":    userID,
		"email":      email,
		"token":      rawToken,
		"expires_at": expiresAt.UTC().Format(time.RFC3339),
	}

	encoded, err := json.Marshal(payload)
	if err == nil {
		if file, openErr := os.OpenFile("/tmp/go-workout-email-verification-outbox.jsonl", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600); openErr == nil {
			_, _ = file.Write(append(encoded, '\n'))
			_ = file.Close()
		}
	}

	log.Printf(
		"verification email dispatch queued for user_id=%d email=%s expires_at=%s",
		userID,
		email,
		expiresAt.UTC().Format(time.RFC3339),
	)
}
