package services

import (
	"database/sql"
	"errors"
	"log"
	"time"

	"my-go-server/config"
	"my-go-server/models"
	"my-go-server/utils"
)

var ErrSessionNotFound = errors.New("session not found")
var ErrRefreshTokenInvalid = errors.New("refresh token invalid")
var ErrRefreshTokenExpired = errors.New("refresh token expired")

func CreateUserSession(userID int64, refreshToken string, expiresAt time.Time) error {
	_, err := config.DB.Exec(`
		INSERT INTO user_sessions (user_id, refresh_token_hash, expires_at, created_at)
		VALUES (?, ?, ?, UTC_TIMESTAMP())
	`, userID, utils.HashToken(refreshToken), expiresAt.UTC())

	return err
}

func RevokeUserSession(userID int64, refreshToken string) error {
	result, err := config.DB.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND refresh_token_hash = ?
		  AND revoked_at IS NULL
	`, userID, utils.HashToken(refreshToken))
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return ErrSessionNotFound
	}

	return nil
}

func GetActiveUserSession(userID int64, refreshToken string) (bool, error) {
	var exists int

	err := config.DB.QueryRow(`
		SELECT 1
		FROM user_sessions
		WHERE user_id = ?
		  AND refresh_token_hash = ?
		  AND revoked_at IS NULL
		  AND expires_at > UTC_TIMESTAMP()
		LIMIT 1
	`, userID, utils.HashToken(refreshToken)).Scan(&exists)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}

	return true, nil
}

func RefreshUserSession(refreshToken string) (models.User, string, string, error) {
	hashedToken := utils.HashToken(refreshToken)

	var sessionID int64
	var user models.User
	var expiresAt time.Time
	var revokedAt sql.NullTime
	var emailVerifiedAt sql.NullTime
	var lastLoginAt sql.NullTime

	err := config.DB.QueryRow(`
		SELECT s.id, s.expires_at, s.revoked_at,
		       u.id, u.email, u.is_active, u.email_verified_at, u.last_login_at, u.created_at, u.updated_at
		FROM user_sessions s
		INNER JOIN users u ON u.id = s.user_id
		WHERE s.refresh_token_hash = ?
		LIMIT 1
	`, hashedToken).Scan(
		&sessionID,
		&expiresAt,
		&revokedAt,
		&user.ID,
		&user.Email,
		&user.IsActive,
		&emailVerifiedAt,
		&lastLoginAt,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Printf("refresh failed: token not found")
			return models.User{}, "", "", ErrRefreshTokenInvalid
		}
		return models.User{}, "", "", err
	}

	if emailVerifiedAt.Valid {
		user.EmailVerifiedAt = &emailVerifiedAt.Time
	}
	if lastLoginAt.Valid {
		user.LastLoginAt = &lastLoginAt.Time
	}

	if revokedAt.Valid {
		log.Printf("refresh failed: revoked token for user_id=%d", user.ID)
		return models.User{}, "", "", ErrRefreshTokenInvalid
	}

	if expiresAt.UTC().Before(time.Now().UTC()) {
		log.Printf("refresh failed: expired token for user_id=%d", user.ID)
		return models.User{}, "", "", ErrRefreshTokenExpired
	}

	if !user.IsActive {
		log.Printf("refresh failed: inactive user_id=%d", user.ID)
		return models.User{}, "", "", ErrRefreshTokenInvalid
	}

	accessToken, err := utils.GenerateToken(user.ID, user.Email)
	if err != nil {
		return models.User{}, "", "", err
	}

	newRefreshToken, err := utils.GenerateRefreshToken()
	if err != nil {
		return models.User{}, "", "", err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.User{}, "", "", err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE id = ? AND revoked_at IS NULL
	`, sessionID)
	if err != nil {
		return models.User{}, "", "", err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.User{}, "", "", err
	}
	if rowsAffected == 0 {
		log.Printf("refresh failed: token reuse detected for user_id=%d", user.ID)
		return models.User{}, "", "", ErrRefreshTokenInvalid
	}

	_, err = tx.Exec(`
		INSERT INTO user_sessions (user_id, refresh_token_hash, expires_at, created_at, last_used_at)
		VALUES (?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
	`, user.ID, utils.HashToken(newRefreshToken), time.Now().UTC().Add(30*24*time.Hour))
	if err != nil {
		return models.User{}, "", "", err
	}

	if err := tx.Commit(); err != nil {
		return models.User{}, "", "", err
	}

	log.Printf("refresh succeeded: rotated session for user_id=%d", user.ID)
	return user, accessToken, newRefreshToken, nil
}

func RevokeAllUserSessions(userID int64) error {
	_, err := config.DB.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND revoked_at IS NULL
	`, userID)

	return err
}
