package models

import (
	"errors"
	"strings"
	"time"
)

type Weekday struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	SortOrder uint8     `json:"sort_order"`
	CreatedAt time.Time `json:"created_at"`
}

func (w *Weekday) Validate() error {
	if strings.TrimSpace(w.Code) == "" {
		return errors.New("code is required")
	}

	if strings.TrimSpace(w.Name) == "" {
		return errors.New("name is required")
	}

	if w.SortOrder == 0 {
		return errors.New("sort order is required")
	}

	return nil
}
