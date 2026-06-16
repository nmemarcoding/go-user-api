package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func ListBodyMeasurementTypes() ([]models.UserBodyMeasurementType, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, created_at
		FROM user_body_measurement_types
		ORDER BY id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	types := make([]models.UserBodyMeasurementType, 0)
	for rows.Next() {
		measurementType, err := scanUserBodyMeasurementTypeRow(rows)
		if err != nil {
			return nil, err
		}
		types = append(types, measurementType)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return types, nil
}

type bodyMeasurementTypeScanner interface {
	Scan(dest ...any) error
}

func scanUserBodyMeasurementTypeRow(row bodyMeasurementTypeScanner) (models.UserBodyMeasurementType, error) {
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
