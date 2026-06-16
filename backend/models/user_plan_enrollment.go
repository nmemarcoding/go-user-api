package models

import (
	"errors"
	"strings"
	"time"
)

type UserPlanEnrollment struct {
	ID            int64      `json:"id"`
	UserID        int64      `json:"user_id"`
	WorkoutPlanID int64      `json:"workout_plan_id"`
	Status        string     `json:"status"`
	StartedOn     time.Time  `json:"started_on"`
	EndedOn       *time.Time `json:"ended_on,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

func (u *UserPlanEnrollment) Validate() error {
	if u.UserID <= 0 {
		return errors.New("user id is required")
	}

	if u.WorkoutPlanID <= 0 {
		return errors.New("workout plan id is required")
	}

	if strings.TrimSpace(u.Status) == "" {
		return errors.New("status is required")
	}

	if u.StartedOn.IsZero() {
		return errors.New("started on is required")
	}

	return nil
}
