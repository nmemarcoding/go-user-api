package models

import (
	"errors"
	"strings"
	"time"
)

type UserExercisePersonalRecord struct {
	ID                  int64     `json:"id"`
	UserID              int64     `json:"user_id"`
	ExerciseID          int64     `json:"exercise_id"`
	RecordType          string    `json:"record_type"`
	Value               float64   `json:"value"`
	Unit                string    `json:"unit,omitempty"`
	AchievedAt          time.Time `json:"achieved_at"`
	WorkoutSessionSetID *int64    `json:"workout_session_set_id,omitempty"`
	CreatedAt           time.Time `json:"created_at"`
}

func (u *UserExercisePersonalRecord) Validate() error {
	if u.UserID <= 0 {
		return errors.New("user id is required")
	}

	if u.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	if strings.TrimSpace(u.RecordType) == "" {
		return errors.New("record type is required")
	}

	if u.Value <= 0 {
		return errors.New("value is required")
	}

	if u.AchievedAt.IsZero() {
		return errors.New("achieved at is required")
	}

	return nil
}
