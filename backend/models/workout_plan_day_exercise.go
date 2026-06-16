package models

import (
	"errors"
	"time"
)

type WorkoutPlanDayExercise struct {
	ID                 int64     `json:"id"`
	WorkoutPlanDayID   int64     `json:"workout_plan_day_id"`
	ExerciseID         int64     `json:"exercise_id"`
	OrderIndex         int       `json:"order_index"`
	Notes              string    `json:"notes,omitempty"`
	DefaultRestSeconds *uint     `json:"default_rest_seconds,omitempty"`
	CreatedAt          time.Time `json:"created_at"`
}

func (w *WorkoutPlanDayExercise) Validate() error {
	if w.WorkoutPlanDayID <= 0 {
		return errors.New("workout plan day id is required")
	}

	if w.ExerciseID <= 0 {
		return errors.New("exercise id is required")
	}

	if w.OrderIndex <= 0 {
		return errors.New("order index is required")
	}

	return nil
}
