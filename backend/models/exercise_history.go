package models

import "time"

type ExerciseHistoryItem struct {
	WorkoutDate string    `json:"workout_date"`
	Reps        uint16    `json:"reps"`
	Weight      float64   `json:"weight"`
	SetNumber   uint8     `json:"set_number"`
	CompletedAt time.Time `json:"completed_at"`
}
