package models

import (
	"errors"
	"time"
)

type WorkoutPlanDayExerciseSet struct {
	ID                       int64     `json:"id"`
	WorkoutPlanDayExerciseID int64     `json:"workout_plan_day_exercise_id"`
	SetNumber                uint8     `json:"set_number"`
	TargetRepsMin            *uint16   `json:"target_reps_min,omitempty"`
	TargetRepsMax            *uint16   `json:"target_reps_max,omitempty"`
	TargetWeightValue        *float64  `json:"target_weight_value,omitempty"`
	TargetWeightUnit         string    `json:"target_weight_unit,omitempty"`
	RestSeconds              *uint     `json:"rest_seconds,omitempty"`
	CreatedAt                time.Time `json:"created_at"`
}

func (w *WorkoutPlanDayExerciseSet) Validate() error {
	if w.WorkoutPlanDayExerciseID <= 0 {
		return errors.New("workout plan day exercise id is required")
	}

	if w.SetNumber == 0 {
		return errors.New("set number is required")
	}

	return nil
}
