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

	"golang.org/x/crypto/bcrypt"
)

const PasswordResetTTL = time.Hour

var ErrResetTokenInvalid = errors.New("reset token invalid")
var ErrResetTokenExpired = errors.New("reset token expired")

func RequestPasswordReset(email string) error {
	log.Printf("forgot password requested for email=%s", email)

	user, err := getUserByNormalizedEmail(email)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil
		}
		return err
	}

	if !user.IsActive {
		return nil
	}

	rawToken, err := utils.GenerateRefreshToken()
	if err != nil {
		return err
	}

	tokenHash := utils.HashToken(rawToken)
	expiresAt := time.Now().UTC().Add(PasswordResetTTL)

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`
		UPDATE password_resets
		SET used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND used_at IS NULL
		  AND expires_at > UTC_TIMESTAMP()
	`, user.ID); err != nil {
		return err
	}

	if _, err := tx.Exec(`
		INSERT INTO password_resets (user_id, token_hash, expires_at)
		VALUES (?, ?, ?)
	`, user.ID, tokenHash, expiresAt); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	go dispatchPasswordResetEmail(user.ID, user.Email, rawToken, expiresAt)

	log.Printf("password reset token created for user_id=%d", user.ID)
	return nil
}

func ResetPassword(rawToken, password string) error {
	tokenHash := utils.HashToken(rawToken)

	type resetRow struct {
		ResetID   int64
		UserID    int64
		UserEmail string
		IsActive  bool
		ExpiresAt time.Time
		UsedAt    sql.NullTime
	}

	var row resetRow
	err := config.DB.QueryRow(`
		SELECT pr.id, pr.user_id, pr.expires_at, pr.used_at, u.email, u.is_active
		FROM password_resets pr
		INNER JOIN users u ON u.id = pr.user_id
		WHERE pr.token_hash = ?
		LIMIT 1
	`, tokenHash).Scan(
		&row.ResetID,
		&row.UserID,
		&row.ExpiresAt,
		&row.UsedAt,
		&row.UserEmail,
		&row.IsActive,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Printf("password reset failed: token not found")
			return ErrResetTokenInvalid
		}
		return err
	}

	if row.UsedAt.Valid {
		log.Printf("password reset failed: token already used for user_id=%d", row.UserID)
		return ErrResetTokenInvalid
	}

	if row.ExpiresAt.UTC().Before(time.Now().UTC()) {
		log.Printf("password reset failed: token expired for user_id=%d", row.UserID)
		return ErrResetTokenExpired
	}

	if !row.IsActive {
		log.Printf("password reset failed: inactive user_id=%d", row.UserID)
		return ErrResetTokenInvalid
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`
		UPDATE users
		SET password_hash = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, string(passwordHash), row.UserID); err != nil {
		return err
	}

	result, err := tx.Exec(`
		UPDATE password_resets
		SET used_at = UTC_TIMESTAMP()
		WHERE id = ?
		  AND used_at IS NULL
	`, row.ResetID)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		log.Printf("password reset failed: token reuse detected for user_id=%d", row.UserID)
		return ErrResetTokenInvalid
	}

	if _, err := tx.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND revoked_at IS NULL
	`, row.UserID); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	log.Printf("password reset succeeded for user_id=%d", row.UserID)
	return nil
}

func getUserByNormalizedEmail(email string) (userRow, error) {
	row := config.DB.QueryRow(`
		SELECT id, email, is_active
		FROM users
		WHERE LOWER(email) = ?
		LIMIT 1
	`, email)

	var user userRow
	err := row.Scan(&user.ID, &user.Email, &user.IsActive)
	if err != nil {
		return userRow{}, err
	}

	return user, nil
}

func dispatchPasswordResetEmail(userID int64, email, rawToken string, expiresAt time.Time) {
	payload := map[string]any{
		"user_id":    userID,
		"email":      email,
		"token":      rawToken,
		"expires_at": expiresAt.UTC().Format(time.RFC3339),
	}

	encoded, err := json.Marshal(payload)
	if err == nil {
		if file, openErr := os.OpenFile("/tmp/go-workout-password-reset-outbox.jsonl", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600); openErr == nil {
			_, _ = file.Write(append(encoded, '\n'))
			_ = file.Close()
		}
	}

	log.Printf(
		"password reset email dispatch queued for user_id=%d email=%s expires_at=%s",
		userID,
		email,
		expiresAt.UTC().Format(time.RFC3339),
	)
}

type userRow struct {
	ID       int64
	Email    string
	IsActive bool
}
