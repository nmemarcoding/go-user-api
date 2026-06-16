package models

import (
	"errors"
	"time"
)

type UserExerciseStat struct {
	UserID                    int64     `json:"user_id"`
	ExerciseID                int64     `json:"exercise_id"`
	LastCompletedSessionSetID *int64    `json:"last_completed_session_set_id,omitempty"`
	LastWeightValue           *float64  `json:"last_weight_value,omitempty"`
	LastWeightUnit            string    `json:"last_weight_unit,omitempty"`
	LastReps                  *uint16   `json:"last_reps,omitempty"`
	PersonalBestWeightValue   *float64  `json:"personal_best_weight_value,omitempty"`
	PersonalBestWeightUnit    string    `json:"personal_best_weight_unit,omitempty"`
	PersonalBestReps          *uint16   `json:"personal_best_reps,omitempty"`
	UpdatedAt                 time.Time `json:"updated_at"`
}

func (u *UserExerciseStat) Validate() error {
	if u.UserID <= 0 {
		return errors.New("user id is required")
	}

	if u.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	return nil
}
