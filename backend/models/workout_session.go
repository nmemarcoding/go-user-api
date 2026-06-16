package models

import (
	"errors"
	"strings"
	"time"
)

type WorkoutSession struct {
	ID                   int64      `json:"id"`
	UserID               int64      `json:"user_id"`
	UserPlanEnrollmentID *int64     `json:"user_plan_enrollment_id,omitempty"`
	WorkoutPlanDayID     *int64     `json:"workout_plan_day_id,omitempty"`
	ScheduledWeekdayID   *int64     `json:"scheduled_weekday_id,omitempty"`
	Status               string     `json:"status"`
	StartedAt            time.Time  `json:"started_at"`
	CompletedAt          *time.Time `json:"completed_at,omitempty"`
	DurationSeconds      *uint      `json:"duration_seconds,omitempty"`
	TotalVolume          *float64   `json:"total_volume,omitempty"`
	Notes                string     `json:"notes,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

func (w *WorkoutSession) Validate() error {
	if w.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(w.Status) == "" {
		return errors.New("status is required")
	}

	if w.StartedAt.IsZero() {
		return errors.New("started at is required")
	}

	return nil
}
