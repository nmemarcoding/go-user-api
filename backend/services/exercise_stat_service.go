package services

import (
	"database/sql"
	"errors"
	"fmt"

	"my-go-server/config"
)

var ErrUserExerciseStatNotFound = errors.New("user exercise stat not found")

type UserExerciseStatResult struct {
	LastWeight         *float64 `json:"last_weight,omitempty"`
	LastReps           *uint16  `json:"last_reps,omitempty"`
	PersonalBestWeight *float64 `json:"personal_best_weight,omitempty"`
	PersonalBestReps   *uint16  `json:"personal_best_reps,omitempty"`
}

func GetUserExerciseStat(userID, exerciseID int64) (UserExerciseStatResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return UserExerciseStatResult{}, ErrUserNotFound
		}
		return UserExerciseStatResult{}, err
	}
	if !user.IsActive {
		return UserExerciseStatResult{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(exerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return UserExerciseStatResult{}, ErrExerciseNotFound
		}
		return UserExerciseStatResult{}, err
	}

	var (
		lastWeightValue         sql.NullFloat64
		lastReps                sql.NullInt64
		personalBestWeightValue sql.NullFloat64
		personalBestReps        sql.NullInt64
	)

	row := config.DB.QueryRow(`
		SELECT
			last_weight_value,
			last_reps,
			personal_best_weight_value,
			personal_best_reps
		FROM user_exercise_stats
		WHERE user_id = ? AND exercise_id = ?
	`, userID, exerciseID)

	if err := row.Scan(&lastWeightValue, &lastReps, &personalBestWeightValue, &personalBestReps); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return UserExerciseStatResult{}, ErrUserExerciseStatNotFound
		}
		return UserExerciseStatResult{}, fmt.Errorf("scan exercise stat: %w", err)
	}

	var result UserExerciseStatResult
	if lastWeightValue.Valid {
		value := lastWeightValue.Float64
		result.LastWeight = &value
	}
	if lastReps.Valid && lastReps.Int64 > 0 {
		value := uint16(lastReps.Int64)
		result.LastReps = &value
	}
	if personalBestWeightValue.Valid {
		value := personalBestWeightValue.Float64
		result.PersonalBestWeight = &value
	}
	if personalBestReps.Valid && personalBestReps.Int64 > 0 {
		value := uint16(personalBestReps.Int64)
		result.PersonalBestReps = &value
	}

	return result, nil
}
