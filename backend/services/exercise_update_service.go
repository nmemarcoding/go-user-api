package services

import (
	"database/sql"
	"errors"
	"strings"

	"my-go-server/config"
)

type UpdateExerciseInput struct {
	ActorUserID          int64
	ExerciseID           int64
	Name                 string
	Slug                 string
	Description          string
	Instructions         string
	PrimaryMuscleGroupID int64
	EquipmentTypeID      *int64
	DifficultyLevelID    *int64
	IsActive             bool
}

func UpdateExercise(input UpdateExerciseInput) (ExerciseDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetail{}, ErrUserNotFound
		}
		return ExerciseDetail{}, err
	}
	if !actor.IsActive {
		return ExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(input.ExerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetail{}, ErrExerciseNotFound
		}
		return ExerciseDetail{}, err
	}

	name := strings.TrimSpace(input.Name)
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	description := strings.TrimSpace(input.Description)
	instructions := strings.TrimSpace(input.Instructions)

	if name == "" {
		return ExerciseDetail{}, errors.New("name is required")
	}
	if slug == "" {
		return ExerciseDetail{}, errors.New("slug is required")
	}
	if input.PrimaryMuscleGroupID <= 0 {
		return ExerciseDetail{}, ErrMuscleGroupNotFound
	}

	if exists, err := exerciseNameExistsExcept(name, input.ExerciseID); err != nil {
		return ExerciseDetail{}, err
	} else if exists {
		return ExerciseDetail{}, ErrExerciseNameAlreadyExists
	}

	if exists, err := exerciseSlugExistsExcept(slug, input.ExerciseID); err != nil {
		return ExerciseDetail{}, err
	} else if exists {
		return ExerciseDetail{}, ErrExerciseSlugAlreadyExists
	}

	if _, err := getMuscleGroupByID(input.PrimaryMuscleGroupID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetail{}, ErrMuscleGroupNotFound
		}
		return ExerciseDetail{}, err
	}

	if input.EquipmentTypeID != nil {
		if _, err := getEquipmentTypeByID(*input.EquipmentTypeID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseDetail{}, ErrEquipmentTypeNotFound
			}
			return ExerciseDetail{}, err
		}
	}

	if input.DifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*input.DifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseDetail{}, ErrDifficultyLevelNotFound
			}
			return ExerciseDetail{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE exercises
		SET name = ?, slug = ?, description = ?, instructions = ?, primary_muscle_group_id = ?, equipment_type_id = ?, difficulty_level_id = ?, is_active = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, name, slug, nullString(description), nullString(instructions), input.PrimaryMuscleGroupID, input.EquipmentTypeID, input.DifficultyLevelID, input.IsActive, input.ExerciseID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_exercises_name") {
			return ExerciseDetail{}, ErrExerciseNameAlreadyExists
		}
		if strings.Contains(err.Error(), "uq_exercises_slug") {
			return ExerciseDetail{}, ErrExerciseSlugAlreadyExists
		}
		return ExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return ExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		return ExerciseDetail{}, ErrExerciseNotFound
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetail{}, err
	}

	return GetExerciseByID(input.ExerciseID)
}

type PatchExerciseInput struct {
	ActorUserID          int64
	ExerciseID           int64
	Name                 *string
	Slug                 *string
	Description          *string
	Instructions         *string
	PrimaryMuscleGroupID *int64
	EquipmentTypeID      *int64
	DifficultyLevelID    *int64
	IsActive             *bool
}

func PatchExercise(input PatchExerciseInput) (ExerciseDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetail{}, ErrUserNotFound
		}
		return ExerciseDetail{}, err
	}
	if !actor.IsActive {
		return ExerciseDetail{}, ErrUserInactive
	}

	existing, err := GetExerciseByID(input.ExerciseID)
	if err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetail{}, ErrExerciseNotFound
		}
		return ExerciseDetail{}, err
	}

	newName := existing.Name
	if input.Name != nil {
		newName = strings.TrimSpace(*input.Name)
		if newName == "" {
			return ExerciseDetail{}, errors.New("name is required")
		}
	}

	newSlug := existing.Slug
	if input.Slug != nil {
		newSlug = strings.ToLower(strings.TrimSpace(*input.Slug))
		if newSlug == "" {
			return ExerciseDetail{}, errors.New("slug is required")
		}
	}

	newDescription := existing.Description
	if input.Description != nil {
		newDescription = strings.TrimSpace(*input.Description)
	}

	newInstructions := existing.Instructions
	if input.Instructions != nil {
		newInstructions = strings.TrimSpace(*input.Instructions)
	}

	newPrimaryMuscleGroupID := existing.PrimaryMuscleGroupID
	if input.PrimaryMuscleGroupID != nil {
		if *input.PrimaryMuscleGroupID <= 0 {
			return ExerciseDetail{}, ErrMuscleGroupNotFound
		}
		newPrimaryMuscleGroupID = *input.PrimaryMuscleGroupID
	}

	newEquipmentTypeID := existing.EquipmentTypeID
	if input.EquipmentTypeID != nil {
		if *input.EquipmentTypeID <= 0 {
			return ExerciseDetail{}, ErrEquipmentTypeNotFound
		}
		newEquipmentTypeID = input.EquipmentTypeID
	}

	newDifficultyLevelID := existing.DifficultyLevelID
	if input.DifficultyLevelID != nil {
		if *input.DifficultyLevelID <= 0 {
			return ExerciseDetail{}, ErrDifficultyLevelNotFound
		}
		newDifficultyLevelID = input.DifficultyLevelID
	}

	newIsActive := existing.IsActive
	if input.IsActive != nil {
		newIsActive = *input.IsActive
	}

	if input.Name != nil {
		if exists, err := exerciseNameExistsExcept(newName, input.ExerciseID); err != nil {
			return ExerciseDetail{}, err
		} else if exists {
			return ExerciseDetail{}, ErrExerciseNameAlreadyExists
		}
	}

	if input.Slug != nil {
		if exists, err := exerciseSlugExistsExcept(newSlug, input.ExerciseID); err != nil {
			return ExerciseDetail{}, err
		} else if exists {
			return ExerciseDetail{}, ErrExerciseSlugAlreadyExists
		}
	}

	if input.PrimaryMuscleGroupID != nil {
		if _, err := getMuscleGroupByID(newPrimaryMuscleGroupID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseDetail{}, ErrMuscleGroupNotFound
			}
			return ExerciseDetail{}, err
		}
	}

	if input.EquipmentTypeID != nil {
		if _, err := getEquipmentTypeByID(*newEquipmentTypeID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseDetail{}, ErrEquipmentTypeNotFound
			}
			return ExerciseDetail{}, err
		}
	}

	if input.DifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*newDifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return ExerciseDetail{}, ErrDifficultyLevelNotFound
			}
			return ExerciseDetail{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE exercises
		SET name = ?, slug = ?, description = ?, instructions = ?, primary_muscle_group_id = ?, equipment_type_id = ?, difficulty_level_id = ?, is_active = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, newName, newSlug, nullString(newDescription), nullString(newInstructions), newPrimaryMuscleGroupID, newEquipmentTypeID, newDifficultyLevelID, newIsActive, input.ExerciseID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_exercises_name") {
			return ExerciseDetail{}, ErrExerciseNameAlreadyExists
		}
		if strings.Contains(err.Error(), "uq_exercises_slug") {
			return ExerciseDetail{}, ErrExerciseSlugAlreadyExists
		}
		return ExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return ExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		return ExerciseDetail{}, ErrExerciseNotFound
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetail{}, err
	}

	return GetExerciseByID(input.ExerciseID)
}

type DeleteExerciseInput struct {
	ActorUserID int64
	ExerciseID  int64
}

func DeleteExercise(input DeleteExerciseInput) (ExerciseDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetail{}, ErrUserNotFound
		}
		return ExerciseDetail{}, err
	}
	if !actor.IsActive {
		return ExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(input.ExerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetail{}, ErrExerciseNotFound
		}
		return ExerciseDetail{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE exercises
		SET is_active = 0, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, input.ExerciseID)
	if err != nil {
		return ExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return ExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		return ExerciseDetail{}, ErrExerciseNotFound
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetail{}, err
	}

	return GetExerciseByID(input.ExerciseID)
}

func exerciseNameExistsExcept(name string, exerciseID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM exercises
		WHERE name = ?
		  AND id <> ?
		LIMIT 1
	`, name, exerciseID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func exerciseSlugExistsExcept(slug string, exerciseID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM exercises
		WHERE slug = ?
		  AND id <> ?
		LIMIT 1
	`, slug, exerciseID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}
