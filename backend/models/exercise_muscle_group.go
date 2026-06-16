package models

import (
	"errors"
	"strings"
	"time"
)

type ExerciseMuscleGroup struct {
	ExerciseID    int64     `json:"exercise_id"`
	MuscleGroupID int64     `json:"muscle_group_id"`
	Role          string    `json:"role"`
	CreatedAt     time.Time `json:"created_at"`
}

func (e *ExerciseMuscleGroup) Validate() error {
	if e.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	if e.MuscleGroupID <= 0 {
		return errors.New("muscle group id is required")
	}

	if strings.TrimSpace(e.Role) == "" {
		return errors.New("role is required")
	}

	return nil
}
