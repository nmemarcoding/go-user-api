package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrBodyMeasurementTypeNotFound = errors.New("body measurement type not found")

type BodyMeasurementListOptions struct {
	MeasurementTypeID *int64
	StartDate         *time.Time
	EndDate           *time.Time
	Page              int
	PerPage           int
}

type BodyMeasurementListResult struct {
	Items      []models.UserBodyMeasurement
	Total      int
	Page       int
	PerPage    int
	TotalPages int
}

var ErrBodyMeasurementNotFound = errors.New("body measurement not found")

func ListUserBodyMeasurements(userID int64, opts BodyMeasurementListOptions) (BodyMeasurementListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"user_id = ?"}
	args := []any{userID}

	if opts.MeasurementTypeID != nil {
		whereClauses = append(whereClauses, "measurement_type_id = ?")
		args = append(args, *opts.MeasurementTypeID)
	}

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
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM user_body_measurements WHERE %s`, whereSQL)
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return BodyMeasurementListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	query := fmt.Sprintf(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE %s
		ORDER BY recorded_on DESC, id DESC
		LIMIT ? OFFSET ?
	`, whereSQL)

	rows, err := config.DB.Query(query, queryArgs...)
	if err != nil {
		return BodyMeasurementListResult{}, err
	}
	defer rows.Close()

	items := make([]models.UserBodyMeasurement, 0)
	for rows.Next() {
		measurement, err := scanUserBodyMeasurementRow(rows)
		if err != nil {
			return BodyMeasurementListResult{}, err
		}
		items = append(items, measurement)
	}

	if err := rows.Err(); err != nil {
		return BodyMeasurementListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return BodyMeasurementListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func CreateUserBodyMeasurement(userID int64, measurementTypeID int64, value float64, unit string, recordedOn time.Time) (models.UserBodyMeasurement, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrUserNotFound
		}
		return models.UserBodyMeasurement{}, err
	}
	if !user.IsActive {
		return models.UserBodyMeasurement{}, ErrUserInactive
	}

	if _, err := GetBodyMeasurementTypeByID(measurementTypeID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementTypeNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO user_body_measurements (user_id, measurement_type_id, value, unit, recorded_on)
		VALUES (?, ?, ?, ?, ?)
	`, userID, measurementTypeID, value, unit, recordedOn.UTC().Format("2006-01-02"))
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.UserBodyMeasurement{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE id = ?
	`, insertID)

	return scanUserBodyMeasurementRow(row)
}

type UpdateUserBodyMeasurementInput struct {
	UserID            int64
	MeasurementID     int64
	MeasurementTypeID int64
	Value             float64
	Unit              string
	RecordedOn        time.Time
}

func UpdateUserBodyMeasurement(input UpdateUserBodyMeasurementInput) (models.UserBodyMeasurement, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrUserNotFound
		}
		return models.UserBodyMeasurement{}, err
	}
	if !user.IsActive {
		return models.UserBodyMeasurement{}, ErrUserInactive
	}

	if _, err := GetBodyMeasurementTypeByID(input.MeasurementTypeID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementTypeNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_body_measurements
		SET measurement_type_id = ?, value = ?, unit = ?, recorded_on = ?
		WHERE id = ? AND user_id = ?
	`, input.MeasurementTypeID, input.Value, input.Unit, input.RecordedOn.UTC().Format("2006-01-02"), input.MeasurementID, input.UserID)
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}
	if rowsAffected == 0 {
		return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.UserBodyMeasurement{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE id = ? AND user_id = ?
	`, input.MeasurementID, input.UserID)

	measurement, err := scanUserBodyMeasurementRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	return measurement, nil
}

type PatchUserBodyMeasurementInput struct {
	UserID            int64
	MeasurementID     int64
	MeasurementTypeID *int64
	Value             *float64
	Unit              *string
	RecordedOn        *time.Time
}

func PatchUserBodyMeasurement(input PatchUserBodyMeasurementInput) (models.UserBodyMeasurement, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrUserNotFound
		}
		return models.UserBodyMeasurement{}, err
	}
	if !user.IsActive {
		return models.UserBodyMeasurement{}, ErrUserInactive
	}

	existing, err := GetUserBodyMeasurementByID(input.UserID, input.MeasurementID)
	if err != nil {
		if errors.Is(err, ErrBodyMeasurementNotFound) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	newMeasurementTypeID := existing.MeasurementTypeID
	if input.MeasurementTypeID != nil {
		newMeasurementTypeID = *input.MeasurementTypeID
	}

	if _, err := GetBodyMeasurementTypeByID(newMeasurementTypeID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementTypeNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	newValue := existing.Value
	if input.Value != nil {
		newValue = *input.Value
	}

	newUnit := existing.Unit
	if input.Unit != nil {
		newUnit = strings.TrimSpace(*input.Unit)
	}

	newRecordedOn := existing.RecordedOn
	if input.RecordedOn != nil {
		newRecordedOn = input.RecordedOn.UTC()
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_body_measurements
		SET measurement_type_id = ?, value = ?, unit = ?, recorded_on = ?
		WHERE id = ? AND user_id = ?
	`, newMeasurementTypeID, newValue, newUnit, newRecordedOn.Format("2006-01-02"), input.MeasurementID, input.UserID)
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.UserBodyMeasurement{}, err
	}
	if rowsAffected == 0 {
		return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.UserBodyMeasurement{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE id = ? AND user_id = ?
	`, input.MeasurementID, input.UserID)

	measurement, err := scanUserBodyMeasurementRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	return measurement, nil
}

func GetUserBodyMeasurementByID(userID, measurementID int64) (models.UserBodyMeasurement, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrUserNotFound
		}
		return models.UserBodyMeasurement{}, err
	}
	if !user.IsActive {
		return models.UserBodyMeasurement{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, measurement_type_id, value, unit, recorded_on, created_at
		FROM user_body_measurements
		WHERE id = ? AND user_id = ?
	`, measurementID, userID)

	measurement, err := scanUserBodyMeasurementRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurement{}, ErrBodyMeasurementNotFound
		}
		return models.UserBodyMeasurement{}, err
	}

	return measurement, nil
}

func DeleteUserBodyMeasurement(userID, measurementID int64) error {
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

	if _, err := GetUserBodyMeasurementByID(userID, measurementID); err != nil {
		if errors.Is(err, ErrBodyMeasurementNotFound) {
			return ErrBodyMeasurementNotFound
		}
		return err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM user_body_measurements
		WHERE id = ? AND user_id = ?
	`, measurementID, userID)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		return ErrBodyMeasurementNotFound
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	return nil
}

type bodyMeasurementScanner interface {
	Scan(dest ...any) error
}

func scanUserBodyMeasurementRow(row bodyMeasurementScanner) (models.UserBodyMeasurement, error) {
	var measurement models.UserBodyMeasurement
	if err := row.Scan(
		&measurement.ID,
		&measurement.UserID,
		&measurement.MeasurementTypeID,
		&measurement.Value,
		&measurement.Unit,
		&measurement.RecordedOn,
		&measurement.CreatedAt,
	); err != nil {
		if err == sql.ErrNoRows {
			return models.UserBodyMeasurement{}, err
		}
		return models.UserBodyMeasurement{}, err
	}

	return measurement, nil
}

func GetBodyMeasurementTypeByID(id int64) (models.UserBodyMeasurementType, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM user_body_measurement_types
		WHERE id = ?
	`, id)
	var measurementType models.UserBodyMeasurementType
	if err := row.Scan(
		&measurementType.ID,
		&measurementType.Code,
		&measurementType.Name,
		&measurementType.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserBodyMeasurementType{}, err
		}
		return models.UserBodyMeasurementType{}, err
	}

	return measurementType, nil
}

func ParseBodyMeasurementListOptions(query map[string][]string) (BodyMeasurementListOptions, map[string][]string) {
	errors := map[string][]string{}

	var measurementTypeID *int64
	if raw := strings.TrimSpace(firstQueryValue(query, "measurement_type_id")); raw != "" {
		parsed, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || parsed <= 0 {
			errors["measurement_type_id"] = []string{"The measurement type id must be a positive integer"}
		} else {
			measurementTypeID = &parsed
		}
	}

	var startDate *time.Time
	if raw := strings.TrimSpace(firstQueryValue(query, "start_date")); raw != "" {
		parsed, err := time.Parse("2006-01-02", raw)
		if err != nil {
			errors["start_date"] = []string{"The start date must be a valid date"}
		} else {
			startDate = &parsed
		}
	}

	var endDate *time.Time
	if raw := strings.TrimSpace(firstQueryValue(query, "end_date")); raw != "" {
		parsed, err := time.Parse("2006-01-02", raw)
		if err != nil {
			errors["end_date"] = []string{"The end date must be a valid date"}
		} else {
			endDate = &parsed
		}
	}

	page := 1
	if raw := strings.TrimSpace(firstQueryValue(query, "page")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			errors["page"] = []string{"The page must be a positive integer"}
		} else {
			page = parsed
		}
	}

	perPage := 20
	if raw := strings.TrimSpace(firstQueryValue(query, "per_page")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			errors["per_page"] = []string{"The per page must be a positive integer"}
		} else {
			if parsed > 100 {
				parsed = 100
			}
			perPage = parsed
		}
	}

	if len(errors) > 0 {
		return BodyMeasurementListOptions{}, errors
	}

	return BodyMeasurementListOptions{
		MeasurementTypeID: measurementTypeID,
		StartDate:         startDate,
		EndDate:           endDate,
		Page:              page,
		PerPage:           perPage,
	}, nil
}

func firstQueryValue(query map[string][]string, key string) string {
	values := query[key]
	if len(values) == 0 {
		return ""
	}
	return values[0]
}
