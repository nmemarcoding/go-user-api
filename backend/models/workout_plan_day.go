package models

import (
	"errors"
	"strings"
	"time"
)

type WorkoutPlanDay struct {
	ID            int64     `json:"id"`
	WorkoutPlanID int64     `json:"workout_plan_id"`
	DayNumber     uint8     `json:"day_number"`
	Title         string    `json:"title"`
	Description   string    `json:"description,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
}

func (w *WorkoutPlanDay) Validate() error {
	if w.WorkoutPlanID <= 0 {
		return errors.New("workout plan id is required")
	}

	if w.DayNumber == 0 {
		return errors.New("day number is required")
	}

	if strings.TrimSpace(w.Title) == "" {
		return errors.New("title is required")
	}

	return nil
}
