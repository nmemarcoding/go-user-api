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

var ErrWeightLogNotFound = errors.New("weight log not found")

type WeightLogListOptions struct {
	Page      int
	PerPage   int
	StartDate *time.Time
	EndDate   *time.Time
	Sort      string
}

type WeightLogListResult struct {
	Items      []models.UserWeightLog
	Total      int
	Page       int
	PerPage    int
	TotalPages int
}

type WeightProgressSummary struct {
	CurrentWeight    *float64 `json:"current_weight"`
	GoalWeight       *float64 `json:"goal_weight"`
	DifferenceToGoal *float64 `json:"difference_to_goal"`
	StartingWeight   *float64 `json:"starting_weight"`
	TotalChange      *float64 `json:"total_change"`
}

func ListUserWeightLogs(userID int64, opts WeightLogListOptions) (WeightLogListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	sortDirection := "DESC"
	if strings.EqualFold(opts.Sort, "asc") {
		sortDirection = "ASC"
	}

	whereClauses := []string{"user_id = ?"}
	args := []any{userID}

	if opts.StartDate != nil {
		whereClauses = append(whereClauses, "recorded_on >= ?")
		args = append(args, opts.StartDate.UTC().Format("2006-01-02"))
	}

	if opts.EndDate != nil {
		whereClauses = append(whereClauses, "recorded_on <= ?")
		args = append(args, opts.EndDate.UTC().Format("2006-01-02"))
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM user_weight_logs WHERE %s`, whereSQL)
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return WeightLogListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	query := fmt.Sprintf(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE %s
		ORDER BY recorded_on %s, id %s
		LIMIT ? OFFSET ?
	`, whereSQL, sortDirection, sortDirection)

	rows, err := config.DB.Query(query, queryArgs...)
	if err != nil {
		return WeightLogListResult{}, err
	}
	defer rows.Close()

	items := make([]models.UserWeightLog, 0)
	for rows.Next() {
		logEntry, err := scanUserWeightLogRow(rows)
		if err != nil {
			return WeightLogListResult{}, err
		}
		items = append(items, logEntry)
	}

	if err := rows.Err(); err != nil {
		return WeightLogListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return WeightLogListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func GetUserWeightProgressSummary(userID int64) (WeightProgressSummary, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WeightProgressSummary{}, ErrUserNotFound
		}
		return WeightProgressSummary{}, err
	}
	if !user.IsActive {
		return WeightProgressSummary{}, ErrUserInactive
	}

	profile, err := GetCurrentUserProfile(userID)
	if err != nil {
		if errors.Is(err, ErrProfileNotFound) {
			return WeightProgressSummary{}, ErrProfileNotFound
		}
		return WeightProgressSummary{}, err
	}

	var currentWeight *float64
	if profile.CurrentWeightValue != nil {
		currentWeight = profile.CurrentWeightValue
	} else {
		currentLog, err := GetLatestUserWeightLog(userID)
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return WeightProgressSummary{}, err
		}
		if err == nil {
			currentWeight = &currentLog.WeightValue
		}
	}

	var goalWeight *float64
	if profile.GoalWeightValue != nil {
		goalWeight = profile.GoalWeightValue
	}

	startingWeight := currentWeight
	earliestLog, err := GetEarliestUserWeightLog(userID)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return WeightProgressSummary{}, err
	}
	if err == nil {
		startingWeight = &earliestLog.WeightValue
	}

	var differenceToGoal *float64
	if currentWeight != nil && goalWeight != nil {
		value := *currentWeight - *goalWeight
		differenceToGoal = &value
	}

	var totalChange *float64
	if currentWeight != nil && startingWeight != nil {
		value := *currentWeight - *startingWeight
		totalChange = &value
	}

	return WeightProgressSummary{
		CurrentWeight:    currentWeight,
		GoalWeight:       goalWeight,
		DifferenceToGoal: differenceToGoal,
		StartingWeight:   startingWeight,
		TotalChange:      totalChange,
	}, nil
}

func CreateUserWeightLog(userID int64, weightValue float64, weightUnit string, recordedOn time.Time, note string) (models.UserWeightLog, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		return models.UserWeightLog{}, err
	}
	if !user.IsActive {
		return models.UserWeightLog{}, ErrUserInactive
	}

	if strings.TrimSpace(weightUnit) == "" {
		weightUnit = "kg"
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO user_weight_logs (user_id, weight_value, weight_unit, recorded_on, note)
		VALUES (?, ?, ?, ?, ?)
	`, userID, weightValue, weightUnit, recordedOn.UTC().Format("2006-01-02"), note)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return models.UserWeightLog{}, err
	}

	if _, err := tx.Exec(`
		UPDATE user_profiles
		SET current_weight_value = ?, current_weight_unit = ?, updated_at = UTC_TIMESTAMP()
		WHERE user_id = ?
	`, weightValue, weightUnit, userID); err != nil {
		return models.UserWeightLog{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.UserWeightLog{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE id = ?
	`, insertID)

	return scanUserWeightLogRow(row)
}

type UpdateUserWeightLogInput struct {
	UserID      int64
	WeightLogID int64
	WeightValue float64
	WeightUnit  string
	RecordedOn  time.Time
	Note        string
}

func UpdateUserWeightLog(input UpdateUserWeightLogInput) (models.UserWeightLog, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserWeightLog{}, ErrUserNotFound
		}
		return models.UserWeightLog{}, err
	}
	if !user.IsActive {
		return models.UserWeightLog{}, ErrUserInactive
	}

	if strings.TrimSpace(input.WeightUnit) == "" {
		input.WeightUnit = "kg"
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_weight_logs
		SET weight_value = ?, weight_unit = ?, recorded_on = ?, note = ?
		WHERE id = ? AND user_id = ?
	`, input.WeightValue, input.WeightUnit, input.RecordedOn.UTC().Format("2006-01-02"), input.Note, input.WeightLogID, input.UserID)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	if rowsAffected == 0 {
		return models.UserWeightLog{}, ErrWeightLogNotFound
	}

	latestRow := tx.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on DESC, id DESC
		LIMIT 1
	`, input.UserID)

	latestLog, err := scanUserWeightLogRow(latestRow)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	profileResult, err := tx.Exec(`
		UPDATE user_profiles
		SET current_weight_value = ?, current_weight_unit = ?, updated_at = UTC_TIMESTAMP()
		WHERE user_id = ?
	`, latestLog.WeightValue, latestLog.WeightUnit, input.UserID)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	profileRowsAffected, err := profileResult.RowsAffected()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	if profileRowsAffected == 0 {
		return models.UserWeightLog{}, ErrProfileNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.UserWeightLog{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE id = ?
	`, input.WeightLogID)

	return scanUserWeightLogRow(row)
}

type PatchUserWeightLogInput struct {
	UserID      int64
	WeightLogID int64
	WeightValue *float64
	WeightUnit  *string
	RecordedOn  *time.Time
	Note        *string
}

func PatchUserWeightLog(input PatchUserWeightLogInput) (models.UserWeightLog, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserWeightLog{}, ErrUserNotFound
		}
		return models.UserWeightLog{}, err
	}
	if !user.IsActive {
		return models.UserWeightLog{}, ErrUserInactive
	}

	existing, err := GetWeightLogByIDForUser(input.UserID, input.WeightLogID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserWeightLog{}, ErrWeightLogNotFound
		}
		return models.UserWeightLog{}, err
	}

	newWeightValue := existing.WeightValue
	if input.WeightValue != nil {
		newWeightValue = *input.WeightValue
	}

	newWeightUnit := existing.WeightUnit
	if input.WeightUnit != nil {
		newWeightUnit = strings.TrimSpace(*input.WeightUnit)
	}

	newRecordedOn := existing.RecordedOn
	if input.RecordedOn != nil {
		newRecordedOn = input.RecordedOn.UTC()
	}

	newNote := existing.Note
	if input.Note != nil {
		newNote = strings.TrimSpace(*input.Note)
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_weight_logs
		SET weight_value = ?, weight_unit = ?, recorded_on = ?, note = ?
		WHERE id = ? AND user_id = ?
	`, newWeightValue, newWeightUnit, newRecordedOn.Format("2006-01-02"), newNote, input.WeightLogID, input.UserID)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.UserWeightLog{}, err
	}
	if rowsAffected == 0 {
		return models.UserWeightLog{}, ErrWeightLogNotFound
	}

	latestRow := tx.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on DESC, id DESC
		LIMIT 1
	`, input.UserID)

	latestLog, err := scanUserWeightLogRow(latestRow)
	if err != nil {
		return models.UserWeightLog{}, err
	}

	if _, err := tx.Exec(`
		UPDATE user_profiles
		SET current_weight_value = ?, current_weight_unit = ?, updated_at = UTC_TIMESTAMP()
		WHERE user_id = ?
	`, latestLog.WeightValue, latestLog.WeightUnit, input.UserID); err != nil {
		return models.UserWeightLog{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.UserWeightLog{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE id = ?
	`, input.WeightLogID)

	return scanUserWeightLogRow(row)
}

func DeleteUserWeightLog(userID, weightLogID int64) error {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrUserNotFound
		}
		return err
	}
	if !user.IsActive {
		return ErrUserInactive
	}

	existing, err := GetWeightLogByIDForUser(userID, weightLogID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrWeightLogNotFound
		}
		return err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM user_weight_logs
		WHERE id = ? AND user_id = ?
	`, existing.ID, userID)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		return ErrWeightLogNotFound
	}

	latestRow := tx.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on DESC, id DESC
		LIMIT 1
	`, userID)

	latestLog, err := scanUserWeightLogRow(latestRow)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			if _, err := tx.Exec(`
				UPDATE user_profiles
				SET current_weight_value = NULL, current_weight_unit = '', updated_at = UTC_TIMESTAMP()
				WHERE user_id = ?
			`, userID); err != nil {
				return err
			}
		} else {
			return err
		}
	} else {
		if _, err := tx.Exec(`
			UPDATE user_profiles
			SET current_weight_value = ?, current_weight_unit = ?, updated_at = UTC_TIMESTAMP()
			WHERE user_id = ?
		`, latestLog.WeightValue, latestLog.WeightUnit, userID); err != nil {
			return err
		}
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	return nil
}

func GetWeightLogByIDForUser(userID, weightLogID int64) (models.UserWeightLog, error) {
	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE id = ? AND user_id = ?
	`, weightLogID, userID)

	return scanUserWeightLogRow(row)
}

func GetLatestUserWeightLog(userID int64) (models.UserWeightLog, error) {
	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on DESC, id DESC
		LIMIT 1
	`, userID)

	return scanUserWeightLogRow(row)
}

func GetEarliestUserWeightLog(userID int64) (models.UserWeightLog, error) {
	row := config.DB.QueryRow(`
		SELECT id, user_id, weight_value, weight_unit, recorded_on, note, created_at
		FROM user_weight_logs
		WHERE user_id = ?
		ORDER BY recorded_on ASC, id ASC
		LIMIT 1
	`, userID)

	return scanUserWeightLogRow(row)
}

type weightLogScanner interface {
	Scan(dest ...any) error
}

func scanUserWeightLogRow(row weightLogScanner) (models.UserWeightLog, error) {
	var logEntry models.UserWeightLog
	var note sql.NullString

	if err := row.Scan(
		&logEntry.ID,
		&logEntry.UserID,
		&logEntry.WeightValue,
		&logEntry.WeightUnit,
		&logEntry.RecordedOn,
		&note,
		&logEntry.CreatedAt,
	); err != nil {
		return models.UserWeightLog{}, err
	}

	if note.Valid {
		logEntry.Note = note.String
	}

	return logEntry, nil
}
