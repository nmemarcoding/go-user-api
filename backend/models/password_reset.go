package models

import (
	"errors"
	"strings"
	"time"
)

type PasswordReset struct {
	ID        int64      `json:"id"`
	UserID    int64      `json:"user_id"`
	TokenHash string     `json:"token_hash,omitempty"`
	ExpiresAt time.Time  `json:"expires_at"`
	UsedAt    *time.Time `json:"used_at,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
}

func (p *PasswordReset) Validate() error {
	if p.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(p.TokenHash) == "" {
		return errors.New("token hash is required")
	}

	if p.ExpiresAt.IsZero() {
		return errors.New("expires at is required")
	}

	return nil
}
