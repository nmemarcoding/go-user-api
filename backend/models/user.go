package models

import (
	"errors"
	"strings"
	"time"
)

type User struct {
	ID              int64      `json:"id"`
	Email           string     `json:"email"`
	RoleID          int64      `json:"-"`
	Password        string     `json:"password,omitempty"`
	PasswordHash    string     `json:"password_hash,omitempty"`
	IsActive        bool       `json:"is_active"`
	EmailVerifiedAt *time.Time `json:"email_verified_at,omitempty"`
	LastLoginAt     *time.Time `json:"last_login_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u *User) Validate() error {
	u.Email = strings.TrimSpace(u.Email)

	if u.Email == "" {
		return errors.New("email is required")
	}

	if strings.TrimSpace(u.PasswordHash) == "" {
		return errors.New("password hash is required")
	}

	return nil
}
