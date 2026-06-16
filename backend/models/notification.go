package models

import (
	"errors"
	"strings"
	"time"
)

type Notification struct {
	ID        int64      `json:"id"`
	UserID    int64      `json:"user_id"`
	Type      string     `json:"type"`
	Title     string     `json:"title"`
	Body      string     `json:"body"`
	IsRead    bool       `json:"is_read"`
	CreatedAt time.Time  `json:"created_at"`
	ReadAt    *time.Time `json:"read_at,omitempty"`
}

func (n *Notification) Validate() error {
	if n.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(n.Type) == "" {
		return errors.New("type is required")
	}

	if strings.TrimSpace(n.Title) == "" {
		return errors.New("title is required")
	}

	if strings.TrimSpace(n.Body) == "" {
		return errors.New("body is required")
	}

	return nil
}
