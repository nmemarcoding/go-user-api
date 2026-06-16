package services

import (
	"database/sql"
	"errors"
	"time"

	"my-go-server/config"
)

type ProgressFrequencyItem struct {
	PeriodStart  string `json:"period_start"`
	PeriodEnd    string `json:"period_end"`
	WorkoutCount int    `json:"workout_count"`
}

type ProgressFrequencyResult struct {
	Range       string                  `json:"range"`
	Granularity string                  `json:"granularity"`
	Items       []ProgressFrequencyItem `json:"items"`
}

func GetProgressFrequency(userID int64) (ProgressFrequencyResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ProgressFrequencyResult{}, ErrUserNotFound
		}
		return ProgressFrequencyResult{}, err
	}
	if !user.IsActive {
		return ProgressFrequencyResult{}, ErrUserInactive
	}

	currentWeek := startOfWeekUTC(time.Now().UTC())
	start := currentWeek.AddDate(0, 0, -77)

	rows, err := config.DB.Query(`
		SELECT completed_at
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'completed'
		  AND completed_at >= ?
		ORDER BY completed_at ASC, id ASC
	`, userID, start)
	if err != nil {
		return ProgressFrequencyResult{}, err
	}
	defer rows.Close()

	counts := map[string]int{}
	for rows.Next() {
		var completedAt time.Time
		if err := rows.Scan(&completedAt); err != nil {
			return ProgressFrequencyResult{}, err
		}

		weekStart := startOfWeekUTC(completedAt.UTC())
		key := weekStart.Format("2006-01-02")
		counts[key]++
	}
	if err := rows.Err(); err != nil {
		return ProgressFrequencyResult{}, err
	}

	items := make([]ProgressFrequencyItem, 0, 12)
	for i := 0; i < 12; i++ {
		weekStart := start.AddDate(0, 0, i*7)
		weekEnd := weekStart.AddDate(0, 0, 6)
		key := weekStart.Format("2006-01-02")
		items = append(items, ProgressFrequencyItem{
			PeriodStart:  key,
			PeriodEnd:    weekEnd.Format("2006-01-02"),
			WorkoutCount: counts[key],
		})
	}

	return ProgressFrequencyResult{
		Range:       "12w",
		Granularity: "week",
		Items:       items,
	}, nil
}
