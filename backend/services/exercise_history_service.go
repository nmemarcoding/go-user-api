package services

import (
	"database/sql"
	"errors"
	"fmt"

	"my-go-server/config"
	"my-go-server/models"
)

type ExerciseHistoryListOptions struct {
	Page    int
	PerPage int
}

type ExerciseHistoryListResult struct {
	Items      []models.ExerciseHistoryItem `json:"items"`
	Total      int                          `json:"total"`
	Page       int                          `json:"page"`
	PerPage    int                          `json:"per_page"`
	TotalPages int                          `json:"total_pages"`
}

func ListExerciseHistory(userID, exerciseID int64, opts ExerciseHistoryListOptions) (ExerciseHistoryListResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseHistoryListResult{}, ErrUserNotFound
		}
		return ExerciseHistoryListResult{}, err
	}
	if !user.IsActive {
		return ExerciseHistoryListResult{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(exerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseHistoryListResult{}, ErrExerciseNotFound
		}
		return ExerciseHistoryListResult{}, err
	}

	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	return listExerciseHistory(userID, exerciseID, opts)
}

func listExerciseHistory(userID, exerciseID int64, opts ExerciseHistoryListOptions) (ExerciseHistoryListResult, error) {
	whereSQL := `
		ws.user_id = ?
		AND wse.exercise_id = ?
		AND wss.is_completed = 1
		AND wss.completed_at IS NOT NULL
	`
	args := []any{userID, exerciseID}

	countQuery := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM workout_session_sets wss
		JOIN workout_session_exercises wse ON wse.id = wss.workout_session_exercise_id
		JOIN workout_sessions ws ON ws.id = wse.workout_session_id
		WHERE %s
	`, whereSQL)

	var total int
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return ExerciseHistoryListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT
			DATE_FORMAT(COALESCE(ws.completed_at, ws.started_at), '%%Y-%%m-%%d') AS workout_date,
			COALESCE(wss.actual_reps, 0) AS reps,
			COALESCE(wss.actual_weight_value, 0) AS weight,
			wss.set_number,
			wss.completed_at
		FROM workout_session_sets wss
		JOIN workout_session_exercises wse ON wse.id = wss.workout_session_exercise_id
		JOIN workout_sessions ws ON ws.id = wse.workout_session_id
		WHERE %s
		ORDER BY wss.completed_at DESC, wss.id DESC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return ExerciseHistoryListResult{}, err
	}
	defer rows.Close()

	items := make([]models.ExerciseHistoryItem, 0)
	for rows.Next() {
		var item models.ExerciseHistoryItem
		var reps sql.NullInt64
		var weight sql.NullFloat64
		if err := rows.Scan(
			&item.WorkoutDate,
			&reps,
			&weight,
			&item.SetNumber,
			&item.CompletedAt,
		); err != nil {
			return ExerciseHistoryListResult{}, err
		}

		if reps.Valid && reps.Int64 > 0 {
			item.Reps = uint16(reps.Int64)
		}
		if weight.Valid {
			item.Weight = weight.Float64
		}

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return ExerciseHistoryListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return ExerciseHistoryListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}
