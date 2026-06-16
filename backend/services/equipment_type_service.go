package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func ListEquipmentTypes() ([]models.EquipmentType, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, created_at
		FROM equipment_types
		ORDER BY name ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	types := make([]models.EquipmentType, 0)
	for rows.Next() {
		equipmentType, err := scanEquipmentTypeRow(rows)
		if err != nil {
			return nil, err
		}
		types = append(types, equipmentType)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return types, nil
}

type equipmentTypeScanner interface {
	Scan(dest ...any) error
}

func scanEquipmentTypeRow(row equipmentTypeScanner) (models.EquipmentType, error) {
	var equipmentType models.EquipmentType
	if err := row.Scan(
		&equipmentType.ID,
		&equipmentType.Code,
		&equipmentType.Name,
		&equipmentType.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.EquipmentType{}, err
		}
		return models.EquipmentType{}, err
	}

	return equipmentType, nil
}
