package services

import (
	"database/sql"
	"errors"
	"strings"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrExerciseNameAlreadyExists = errors.New("exercise name already exists")
var ErrExerciseSlugAlreadyExists = errors.New("exercise slug already exists")
var ErrExerciseNotFound = errors.New("exercise not found")
var ErrMuscleGroupNotFound = errors.New("muscle group not found")
var ErrEquipmentTypeNotFound = errors.New("equipment type not found")
var ErrDifficultyLevelNotFound = errors.New("difficulty level not found")

type CreateExerciseInput struct {
	ActorUserID          int64
	Name                 string
	Slug                 string
	Description          string
	Instructions         string
	PrimaryMuscleGroupID int64
	EquipmentTypeID      *int64
	DifficultyLevelID    *int64
	IsActive             bool
}

func CreateExercise(input CreateExerciseInput) (ExerciseCatalogItem, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseCatalogItem{}, ErrUserNotFound
		}
		return ExerciseCatalogItem{}, err
	}
	if !actor.IsActive {
		return ExerciseCatalogItem{}, ErrUserInactive
	}

	name := strings.TrimSpace(input.Name)
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	description := strings.TrimSpace(input.Description)
	instructions := strings.TrimSpace(input.Instructions)

	if name == "" {
		return ExerciseCatalogItem{}, errors.New("name is required")
	}
	if slug == "" {
		return ExerciseCatalogItem{}, errors.New("slug is required")
	}
	if input.PrimaryMuscleGroupID <= 0 {
		return ExerciseCatalogItem{}, ErrMuscleGroupNotFound
	}

	if exists, err := exerciseNameExists(name); err != nil {
		return ExerciseCatalogItem{}, err
	} else if exists {
		return ExerciseCatalogItem{}, ErrExerciseNameAlreadyExists
	}

	if exists, err := exerciseSlugExists(slug); err != nil {
		return ExerciseCatalogItem{}, err
	} else if exists {
		return ExerciseCatalogItem{}, ErrExerciseSlugAlreadyExists
	}

	if _, err := getMuscleGroupByID(input.PrimaryMuscleGroupID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseCatalogItem{}, ErrMuscleGroupNotFound
		}
		return ExerciseCatalogItem{}, err
	}

	if input.EquipmentTypeID != nil {
		if _, err := getEquipmentTypeByID(*input.EquipmentTypeID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseCatalogItem{}, ErrEquipmentTypeNotFound
			}
			return ExerciseCatalogItem{}, err
		}
	}

	if input.DifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*input.DifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseCatalogItem{}, ErrDifficultyLevelNotFound
			}
			return ExerciseCatalogItem{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseCatalogItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO exercises (
			name,
			slug,
			description,
			instructions,
			primary_muscle_group_id,
			equipment_type_id,
			difficulty_level_id,
			is_active
		)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, name, slug, nullString(description), nullString(instructions), input.PrimaryMuscleGroupID, input.EquipmentTypeID, input.DifficultyLevelID, input.IsActive)
	if err != nil {
		if strings.Contains(err.Error(), "uq_exercises_name") {
			return ExerciseCatalogItem{}, ErrExerciseNameAlreadyExists
		}
		if strings.Contains(err.Error(), "uq_exercises_slug") {
			return ExerciseCatalogItem{}, ErrExerciseSlugAlreadyExists
		}
		return ExerciseCatalogItem{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return ExerciseCatalogItem{}, err
	}

	if err := tx.Commit(); err != nil {
		return ExerciseCatalogItem{}, err
	}

	return getExerciseCatalogItemByID(insertID)
}

func exerciseNameExists(name string) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM exercises
		WHERE name = ?
		LIMIT 1
	`, name).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func exerciseSlugExists(slug string) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM exercises
		WHERE slug = ?
		LIMIT 1
	`, slug).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func getMuscleGroupByID(id int64) (models.MuscleGroup, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM muscle_groups
		WHERE id = ?
	`, id)
	var group models.MuscleGroup
	if err := row.Scan(&group.ID, &group.Code, &group.Name, &group.CreatedAt); err != nil {
		return models.MuscleGroup{}, err
	}
	return group, nil
}

func getEquipmentTypeByID(id int64) (models.EquipmentType, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM equipment_types
		WHERE id = ?
	`, id)
	var equip models.EquipmentType
	if err := row.Scan(&equip.ID, &equip.Code, &equip.Name, &equip.CreatedAt); err != nil {
		return models.EquipmentType{}, err
	}
	return equip, nil
}

func getExerciseDifficultyLevelByID(id int64) (models.ExerciseDifficultyLevel, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM exercise_difficulty_levels
		WHERE id = ?
	`, id)
	var level models.ExerciseDifficultyLevel
	if err := row.Scan(&level.ID, &level.Code, &level.Name, &level.CreatedAt); err != nil {
		return models.ExerciseDifficultyLevel{}, err
	}
	return level, nil
}

func getExerciseCatalogItemByID(id int64) (ExerciseCatalogItem, error) {
	row := config.DB.QueryRow(`
		SELECT
			e.id,
			e.name,
			e.slug,
			COALESCE(e.description, ''),
			COALESCE(e.instructions, ''),
			e.primary_muscle_group_id,
			mg.code,
			mg.name,
			e.equipment_type_id,
			e.difficulty_level_id,
			e.is_active,
			e.created_at,
			e.updated_at,
			thumb.url,
			thumb.media_type,
			thumb.sort_order
		FROM exercises e
		INNER JOIN muscle_groups mg ON mg.id = e.primary_muscle_group_id
		LEFT JOIN (
			SELECT em.exercise_id, em.url, em.media_type, em.sort_order
			FROM exercise_media em
			INNER JOIN (
				SELECT exercise_id, MIN(sort_order) AS min_sort_order
				FROM exercise_media
				GROUP BY exercise_id
			) first_media
				ON first_media.exercise_id = em.exercise_id
				AND first_media.min_sort_order = em.sort_order
		) thumb ON thumb.exercise_id = e.id
		WHERE e.id = ?
		LIMIT 1
	`, id)

	return scanExerciseCatalogRow(row)
}

func nullString(value string) any {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	return strings.TrimSpace(value)
}
