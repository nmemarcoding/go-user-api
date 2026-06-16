package models

import (
	"errors"
	"strings"
	"time"
)

type EmailVerificationToken struct {
	ID        int64      `json:"id"`
	UserID    int64      `json:"user_id"`
	TokenHash string     `json:"token_hash,omitempty"`
	ExpiresAt time.Time  `json:"expires_at"`
	UsedAt    *time.Time `json:"used_at,omitempty"`
	RevokedAt *time.Time `json:"revoked_at,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

func (e *EmailVerificationToken) Validate() error {
	if e.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(e.TokenHash) == "" {
		return errors.New("token hash is required")
	}

	if e.ExpiresAt.IsZero() {
		return errors.New("expires at is required")
	}

	return nil
}
