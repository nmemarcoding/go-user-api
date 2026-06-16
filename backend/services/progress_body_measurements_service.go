package services

import (
	"database/sql"
	"errors"
	"strconv"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

type ProgressBodyMeasurementsOptions struct {
	MeasurementTypeID *int64
	Range             string
}

type ProgressBodyMeasurementsResult struct {
	Range string                       `json:"range"`
	Items []models.UserBodyMeasurement `json:"items"`
}

func GetProgressBodyMeasurements(userID int64, opts ProgressBodyMeasurementsOptions) (ProgressBodyMeasurementsResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ProgressBodyMeasurementsResult{}, ErrUserNotFound
		}
		return ProgressBodyMeasurementsResult{}, err
	}
	if !user.IsActive {
		return ProgressBodyMeasurementsResult{}, ErrUserInactive
	}

	trimmedRange := strings.TrimSpace(strings.ToLower(opts.Range))
	if trimmedRange == "" {
		trimmedRange = "30d"
	}

	var start time.Time
	switch trimmedRange {
	case "7d":
		start = startOfDaysAgoUTC(7)
	case "30d":
		start = startOfDaysAgoUTC(30)
	case "90d":
		start = startOfDaysAgoUTC(90)
	case "1y":
		start = startOfDaysAgoUTC(365)
	default:
		return ProgressBodyMeasurementsResult{}, errors.New("invalid range")
	}

	whereClauses := []string{"user_id = ?", "recorded_on >= ?"}
	args := []any{userID, start.UTC().Format("2006-01-02")}
	if opts.MeasurementTypeID != nil {
		whereClauses = append(whereClauses, "measurement_type_id = ?")
		args = append(args, *opts.MeasurementTypeID)
	}

	rows, err := config.DB.Query(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE `+strings.Join(whereClauses, " AND ")+`
		ORDER BY recorded_on ASC, id ASC
	`, args...)
	if err != nil {
		return ProgressBodyMeasurementsResult{}, err
	}
	defer rows.Close()

	items := make([]models.UserBodyMeasurement, 0)
	for rows.Next() {
		measurement, err := scanUserBodyMeasurementRow(rows)
		if err != nil {
			return ProgressBodyMeasurementsResult{}, err
		}
		items = append(items, measurement)
	}
	if err := rows.Err(); err != nil {
		return ProgressBodyMeasurementsResult{}, err
	}

	return ProgressBodyMeasurementsResult{
		Range: trimmedRange,
		Items: items,
	}, nil
}

func ParseBodyMeasurementTypeID(raw string) (*int64, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return nil, nil
	}

	value, err := strconv.ParseInt(trimmed, 10, 64)
	if err != nil || value <= 0 {
		return nil, errors.New("invalid measurement type id")
	}

	return &value, nil
}
