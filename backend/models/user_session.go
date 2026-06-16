package models

import (
	"errors"
	"strings"
	"time"
)

type UserSession struct {
	ID               int64      `json:"id"`
	UserID           int64      `json:"user_id"`
	RefreshTokenHash string     `json:"refresh_token_hash,omitempty"`
	ExpiresAt        time.Time  `json:"expires_at"`
	RevokedAt        *time.Time `json:"revoked_at,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	LastUsedAt       *time.Time `json:"last_used_at,omitempty"`
}

func (s *UserSession) Validate() error {
	if s.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(s.RefreshTokenHash) == "" {
		return errors.New("refresh token hash is required")
	}

	if s.ExpiresAt.IsZero() {
		return errors.New("expires at is required")
	}

	return nil
}
