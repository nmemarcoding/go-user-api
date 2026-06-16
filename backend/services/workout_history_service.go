package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

type WorkoutHistoryListOptions struct {
	Page      int
	PerPage   int
	Status    string
	StartDate *time.Time
	EndDate   *time.Time
}

type WorkoutHistoryListResult struct {
	Items      []models.WorkoutSession `json:"items"`
	Total      int                     `json:"total"`
	Page       int                     `json:"page"`
	PerPage    int                     `json:"per_page"`
	TotalPages int                     `json:"total_pages"`
}

type WorkoutHistorySummaryResult struct {
	TotalWorkouts        int     `json:"total_workouts"`
	CompletedWorkouts    int     `json:"completed_workouts"`
	AbandonedWorkouts    int     `json:"abandoned_workouts"`
	TotalDurationSeconds int64   `json:"total_duration_seconds"`
	TotalVolume          float64 `json:"total_volume"`
}

func ListWorkoutHistory(userID int64, opts WorkoutHistoryListOptions) (WorkoutHistoryListResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutHistoryListResult{}, ErrUserNotFound
		}
		return WorkoutHistoryListResult{}, err
	}
	if !user.IsActive {
		return WorkoutHistoryListResult{}, ErrUserInactive
	}

	return listWorkoutHistory(userID, opts)
}

func listWorkoutHistory(userID int64, opts WorkoutHistoryListOptions) (WorkoutHistoryListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"user_id = ?"}
	args := []any{userID}

	if status := strings.TrimSpace(opts.Status); status != "" {
		whereClauses = append(whereClauses, "LOWER(status) = LOWER(?)")
		args = append(args, status)
	}
	if opts.StartDate != nil {
		whereClauses = append(whereClauses, "started_at >= ?")
		args = append(args, opts.StartDate.UTC())
	}
	if opts.EndDate != nil {
		whereClauses = append(whereClauses, "started_at < ?")
		args = append(args, opts.EndDate.UTC())
	}

	whereSQL := strings.Join(whereClauses, " AND ")
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM workout_sessions WHERE %s`, whereSQL)

	var total int
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return WorkoutHistoryListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT
			id,
			user_id,
			user_plan_enrollment_id,
			workout_plan_day_id,
			scheduled_weekday_id,
			status,
			started_at,
			completed_at,
			duration_seconds,
			total_volume,
			notes,
			created_at,
			updated_at
		FROM workout_sessions
		WHERE %s
		ORDER BY COALESCE(completed_at, started_at) DESC, id DESC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return WorkoutHistoryListResult{}, err
	}
	defer rows.Close()

	items := make([]models.WorkoutSession, 0)
	for rows.Next() {
		session, err := scanWorkoutSessionRow(rows)
		if err != nil {
			return WorkoutHistoryListResult{}, err
		}
		items = append(items, session)
	}
	if err := rows.Err(); err != nil {
		return WorkoutHistoryListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return WorkoutHistoryListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func GetWorkoutHistorySummary(userID int64, opts WorkoutHistoryListOptions) (WorkoutHistorySummaryResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutHistorySummaryResult{}, ErrUserNotFound
		}
		return WorkoutHistorySummaryResult{}, err
	}
	if !user.IsActive {
		return WorkoutHistorySummaryResult{}, ErrUserInactive
	}

	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"user_id = ?"}
	args := []any{userID}

	if status := strings.TrimSpace(opts.Status); status != "" {
		whereClauses = append(whereClauses, "LOWER(status) = LOWER(?)")
		args = append(args, status)
	}
	if opts.StartDate != nil {
		whereClauses = append(whereClauses, "started_at >= ?")
		args = append(args, opts.StartDate.UTC())
	}
	if opts.EndDate != nil {
		whereClauses = append(whereClauses, "started_at < ?")
		args = append(args, opts.EndDate.UTC())
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var result WorkoutHistorySummaryResult
	row := config.DB.QueryRow(fmt.Sprintf(`
		SELECT
			COUNT(*) AS total_workouts,
			COALESCE(SUM(CASE WHEN LOWER(status) = 'completed' THEN 1 ELSE 0 END), 0) AS completed_workouts,
			COALESCE(SUM(CASE WHEN LOWER(status) = 'abandoned' THEN 1 ELSE 0 END), 0) AS abandoned_workouts,
			COALESCE(SUM(COALESCE(duration_seconds, 0)), 0) AS total_duration_seconds,
			COALESCE(SUM(COALESCE(total_volume, 0)), 0) AS total_volume
		FROM workout_sessions
		WHERE %s
	`, whereSQL), args...)

	if err := row.Scan(
		&result.TotalWorkouts,
		&result.CompletedWorkouts,
		&result.AbandonedWorkouts,
		&result.TotalDurationSeconds,
		&result.TotalVolume,
	); err != nil {
		return WorkoutHistorySummaryResult{}, err
	}

	return result, nil
}

func scanWorkoutSessionRow(scanner interface {
	Scan(dest ...any) error
}) (models.WorkoutSession, error) {
	var session models.WorkoutSession
	var userPlanEnrollmentID sql.NullInt64
	var workoutPlanDayID sql.NullInt64
	var scheduledWeekdayID sql.NullInt64
	var completedAt sql.NullTime
	var durationSeconds sql.NullInt64
	var totalVolume sql.NullFloat64
	var notes sql.NullString

	if err := scanner.Scan(
		&session.ID,
		&session.UserID,
		&userPlanEnrollmentID,
		&workoutPlanDayID,
		&scheduledWeekdayID,
		&session.Status,
		&session.StartedAt,
		&completedAt,
		&durationSeconds,
		&totalVolume,
		&notes,
		&session.CreatedAt,
		&session.UpdatedAt,
	); err != nil {
		return models.WorkoutSession{}, err
	}

	if userPlanEnrollmentID.Valid {
		value := userPlanEnrollmentID.Int64
		session.UserPlanEnrollmentID = &value
	}
	if workoutPlanDayID.Valid {
		value := workoutPlanDayID.Int64
		session.WorkoutPlanDayID = &value
	}
	if scheduledWeekdayID.Valid {
		value := scheduledWeekdayID.Int64
		session.ScheduledWeekdayID = &value
	}
	if completedAt.Valid {
		value := completedAt.Time
		session.CompletedAt = &value
	}
	if durationSeconds.Valid {
		value := uint(durationSeconds.Int64)
		session.DurationSeconds = &value
	}
	if totalVolume.Valid {
		value := totalVolume.Float64
		session.TotalVolume = &value
	}
	if notes.Valid {
		session.Notes = notes.String
	}

	return session, nil
}
