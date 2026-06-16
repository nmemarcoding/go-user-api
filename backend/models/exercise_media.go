package models

import (
	"errors"
	"strings"
	"time"
)

type ExerciseMedia struct {
	ID         int64     `json:"id"`
	ExerciseID int64     `json:"exercise_id"`
	MediaType  string    `json:"media_type"`
	URL        string    `json:"url"`
	SortOrder  int       `json:"sort_order"`
	CreatedAt  time.Time `json:"created_at"`
}

func (e *ExerciseMedia) Validate() error {
	if e.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	if strings.TrimSpace(e.MediaType) == "" {
		return errors.New("media type is required")
	}

	if strings.TrimSpace(e.URL) == "" {
		return errors.New("url is required")
	}

	if e.SortOrder <= 0 {
		e.SortOrder = 1
	}

	return nil
}
