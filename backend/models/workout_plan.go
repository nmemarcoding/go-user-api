package models

import (
	"errors"
	"strings"
	"time"
)

type WorkoutPlan struct {
	ID                int64     `json:"id"`
	Name              string    `json:"name"`
	Slug              string    `json:"slug"`
	CategoryID        int64     `json:"category_id"`
	DaysPerWeek       uint8     `json:"days_per_week"`
	Description       string    `json:"description,omitempty"`
	DifficultyLevelID *int64    `json:"difficulty_level_id,omitempty"`
	IsActive          bool      `json:"is_active"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

func (w *WorkoutPlan) Validate() error {
	if strings.TrimSpace(w.Name) == "" {
		return errors.New("name is required")
	}

	if strings.TrimSpace(w.Slug) == "" {
		return errors.New("slug is required")
	}

	if w.CategoryID <= 0 {
		return errors.New("category id is required")
	}

	if w.DaysPerWeek == 0 {
		return errors.New("days per week is required")
	}

	return nil
}
