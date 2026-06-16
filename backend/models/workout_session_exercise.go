package models

import (
	"errors"
	"strings"
	"time"
)

type WorkoutSessionExercise struct {
	ID                      int64     `json:"id"`
	WorkoutSessionID        int64     `json:"workout_session_id"`
	ExerciseID              int64     `json:"exercise_id"`
	SourcePlanDayExerciseID *int64    `json:"source_plan_day_exercise_id,omitempty"`
	OrderIndex              int       `json:"order_index"`
	ExerciseNameSnapshot    string    `json:"exercise_name_snapshot"`
	Notes                   string    `json:"notes,omitempty"`
	CreatedAt               time.Time `json:"created_at"`
}

func (w *WorkoutSessionExercise) Validate() error {
	if w.WorkoutSessionID <= 0 {
		return errors.New("workout session id is required")
	}

	if w.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	if w.OrderIndex <= 0 {
		return errors.New("order index is required")
	}

	if strings.TrimSpace(w.ExerciseNameSnapshot) == "" {
		return errors.New("exercise name snapshot is required")
	}

	return nil
}
