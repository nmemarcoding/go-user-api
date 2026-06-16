package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func ListExerciseDifficultyLevels() ([]models.ExerciseDifficultyLevel, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, created_at
		FROM exercise_difficulty_levels
		ORDER BY name ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	levels := make([]models.ExerciseDifficultyLevel, 0)
	for rows.Next() {
		level, err := scanExerciseDifficultyLevelRow(rows)
		if err != nil {
			return nil, err
		}
		levels = append(levels, level)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return levels, nil
}

type exerciseDifficultyLevelScanner interface {
	Scan(dest ...any) error
}

func scanExerciseDifficultyLevelRow(row exerciseDifficultyLevelScanner) (models.ExerciseDifficultyLevel, error) {
	var level models.ExerciseDifficultyLevel
	if err := row.Scan(
		&level.ID,
		&level.Code,
		&level.Name,
		&level.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.ExerciseDifficultyLevel{}, err
		}
		return models.ExerciseDifficultyLevel{}, err
	}

	return level, nil
}
