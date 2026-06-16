package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func GetUserPersonalRecords(userID int64) ([]models.UserExercisePersonalRecord, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	if !user.IsActive {
		return nil, ErrUserInactive
	}

	rows, err := config.DB.Query(`
		SELECT id, user_id, exercise_id, record_type, value, unit, achieved_at, workout_session_set_id, created_at
		FROM user_exercise_personal_records
		WHERE user_id = ?
		ORDER BY achieved_at DESC, id DESC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	records := make([]models.UserExercisePersonalRecord, 0)
	for rows.Next() {
		var record models.UserExercisePersonalRecord
		var unit sql.NullString
		var workoutSessionSetID sql.NullInt64

		if err := rows.Scan(
			&record.ID,
			&record.UserID,
			&record.ExerciseID,
			&record.RecordType,
			&record.Value,
			&unit,
			&record.AchievedAt,
			&workoutSessionSetID,
			&record.CreatedAt,
		); err != nil {
			return nil, err
		}

		if unit.Valid {
			record.Unit = unit.String
		}
		if workoutSessionSetID.Valid {
			record.WorkoutSessionSetID = &workoutSessionSetID.Int64
		}

		records = append(records, record)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return records, nil
}
