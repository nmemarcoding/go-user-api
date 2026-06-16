package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func ListMuscleGroups() ([]models.MuscleGroup, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, created_at
		FROM muscle_groups
		ORDER BY name ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	groups := make([]models.MuscleGroup, 0)
	for rows.Next() {
		group, err := scanMuscleGroupRow(rows)
		if err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return groups, nil
}

type muscleGroupScanner interface {
	Scan(dest ...any) error
}

func scanMuscleGroupRow(row muscleGroupScanner) (models.MuscleGroup, error) {
	var group models.MuscleGroup
	if err := row.Scan(
		&group.ID,
		&group.Code,
		&group.Name,
		&group.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.MuscleGroup{}, err
		}
		return models.MuscleGroup{}, err
	}

	return group, nil
}
