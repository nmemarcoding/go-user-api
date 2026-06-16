package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

type ProgressBodyWeightResult struct {
	Items []models.UserWeightLog `json:"items"`
}

func GetProgressBodyWeight(userID int64) (ProgressBodyWeightResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ProgressBodyWeightResult{}, ErrUserNotFound
		}
		return ProgressBodyWeightResult{}, err
	}
	if !user.IsActive {
		return ProgressBodyWeightResult{}, ErrUserInactive
	}

	rows, err := config.DB.Query(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on ASC, id ASC
	`, userID)
	if err != nil {
		return ProgressBodyWeightResult{}, err
	}
	defer rows.Close()

	items := make([]models.UserWeightLog, 0)
	for rows.Next() {
		logEntry, err := scanUserWeightLogRow(rows)
		if err != nil {
			return ProgressBodyWeightResult{}, err
		}
		items = append(items, logEntry)
	}
	if err := rows.Err(); err != nil {
		return ProgressBodyWeightResult{}, err
	}

	return ProgressBodyWeightResult{Items: items}, nil
}
