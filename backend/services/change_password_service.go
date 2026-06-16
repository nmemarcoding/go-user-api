package services

import (
	"database/sql"
	"errors"
	"log"

	"my-go-server/config"

	"golang.org/x/crypto/bcrypt"
)

var ErrCurrentPasswordIncorrect = errors.New("current password incorrect")

func ChangePassword(userID int64, currentPassword, newPassword string) error {
	user, err := GetUserByIDWithPasswordHash(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrUserNotFound
		}
		return err
	}

	if !user.IsActive {
		return ErrUserInactive
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(currentPassword)); err != nil {
		log.Printf("change password failed: incorrect current password for user_id=%d", userID)
		return ErrCurrentPasswordIncorrect
	}

	newPasswordHash, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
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
	`, string(newPasswordHash), userID); err != nil {
		return err
	}

	if _, err := tx.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND revoked_at IS NULL
	`, userID); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	log.Printf("password changed successfully for user_id=%d", userID)
	return nil
}
