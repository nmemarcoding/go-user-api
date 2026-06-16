package models

import (
	"errors"
	"time"
)

type WorkoutSessionSet struct {
	ID                       int64      `json:"id"`
	WorkoutSessionExerciseID int64      `json:"workout_session_exercise_id"`
	SourcePlanSetID          *int64     `json:"source_plan_set_id,omitempty"`
	SetNumber                uint8      `json:"set_number"`
	TargetRepsMin            *uint16    `json:"target_reps_min,omitempty"`
	TargetRepsMax            *uint16    `json:"target_reps_max,omitempty"`
	ActualReps               *uint16    `json:"actual_reps,omitempty"`
	TargetWeightValue        *float64   `json:"target_weight_value,omitempty"`
	TargetWeightUnit         string     `json:"target_weight_unit,omitempty"`
	ActualWeightValue        *float64   `json:"actual_weight_value,omitempty"`
	ActualWeightUnit         string     `json:"actual_weight_unit,omitempty"`
	RestSecondsPlanned       *uint      `json:"rest_seconds_planned,omitempty"`
	RestSecondsActual        *uint      `json:"rest_seconds_actual,omitempty"`
	IsCompleted              bool       `json:"is_completed"`
	CompletedAt              *time.Time `json:"completed_at,omitempty"`
	CreatedAt                time.Time  `json:"created_at"`
}

func (w *WorkoutSessionSet) Validate() error {
	if w.WorkoutSessionExerciseID <= 0 {
		return errors.New("workout session exercise id is required")
	}

	if w.SetNumber == 0 {
		return errors.New("set number is required")
	}

	return nil
}
