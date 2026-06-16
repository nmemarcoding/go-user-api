package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"my-go-server/config"
)

type ProgressVolumeListOptions struct {
	Range string
}

type ProgressVolumeItem struct {
	PeriodStart string  `json:"period_start"`
	PeriodEnd   string  `json:"period_end"`
	TotalVolume float64 `json:"total_volume"`
}

type ProgressVolumeResult struct {
	Range       string               `json:"range"`
	Granularity string               `json:"granularity"`
	Items       []ProgressVolumeItem `json:"items"`
}

func GetProgressVolume(userID int64, opts ProgressVolumeListOptions) (ProgressVolumeResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ProgressVolumeResult{}, ErrUserNotFound
		}
		return ProgressVolumeResult{}, err
	}
	if !user.IsActive {
		return ProgressVolumeResult{}, ErrUserInactive
	}

	trimmedRange := strings.TrimSpace(strings.ToLower(opts.Range))
	if trimmedRange == "" {
		trimmedRange = "30d"
	}

	var (
		start       time.Time
		granularity string
	)

	switch trimmedRange {
	case "7d":
		start = startOfDaysAgoUTC(7)
		granularity = "day"
	case "30d":
		start = startOfDaysAgoUTC(30)
		granularity = "week"
	case "90d":
		start = startOfDaysAgoUTC(90)
		granularity = "week"
	case "1y":
		start = startOfDaysAgoUTC(365)
		granularity = "week"
	default:
		return ProgressVolumeResult{}, fmt.Errorf("invalid range")
	}

	items, err := listProgressVolume(userID, start, granularity)
	if err != nil {
		return ProgressVolumeResult{}, err
	}

	return ProgressVolumeResult{
		Range:       trimmedRange,
		Granularity: granularity,
		Items:       items,
	}, nil
}

func listProgressVolume(userID int64, start time.Time, granularity string) ([]ProgressVolumeItem, error) {
	rows, err := config.DB.Query(`
		SELECT completed_at, COALESCE(total_volume, 0)
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'completed'
		  AND completed_at >= ?
		ORDER BY completed_at ASC, id ASC
	`, userID, start.UTC())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	type bucket struct {
		PeriodStart string
		PeriodEnd   string
		TotalVolume float64
	}

	buckets := make([]bucket, 0)
	bucketIndex := map[string]int{}
	for rows.Next() {
		var completedAt time.Time
		var volume float64
		if err := rows.Scan(&completedAt, &volume); err != nil {
			return nil, err
		}

		var periodStart, periodEnd string
		switch granularity {
		case "day":
			day := completedAt.UTC()
			periodStart = day.Format("2006-01-02")
			periodEnd = periodStart
		case "week":
			weekStart := startOfWeekUTC(completedAt.UTC())
			weekEnd := weekStart.AddDate(0, 0, 6)
			periodStart = weekStart.Format("2006-01-02")
			periodEnd = weekEnd.Format("2006-01-02")
		default:
			return nil, fmt.Errorf("invalid granularity")
		}

		key := periodStart + "|" + periodEnd
		if idx, ok := bucketIndex[key]; ok {
			buckets[idx].TotalVolume += volume
			continue
		}

		bucketIndex[key] = len(buckets)
		buckets = append(buckets, bucket{
			PeriodStart: periodStart,
			PeriodEnd:   periodEnd,
			TotalVolume: volume,
		})
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	items := make([]ProgressVolumeItem, 0, len(buckets))
	for _, bucket := range buckets {
		items = append(items, ProgressVolumeItem{
			PeriodStart: bucket.PeriodStart,
			PeriodEnd:   bucket.PeriodEnd,
			TotalVolume: bucket.TotalVolume,
		})
	}

	return items, nil
}

func startOfDaysAgoUTC(days int) time.Time {
	now := time.Now().UTC().AddDate(0, 0, -days)
	return time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
}

func startOfWeekUTC(t time.Time) time.Time {
	utc := t.UTC()
	offset := (int(utc.Weekday()) + 6) % 7
	weekStart := utc.AddDate(0, 0, -offset)
	return time.Date(weekStart.Year(), weekStart.Month(), weekStart.Day(), 0, 0, 0, 0, time.UTC)
}
