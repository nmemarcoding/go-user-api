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

var ErrPlanCategoryNotFound = errors.New("plan category not found")
var ErrWorkoutPlanNotFound = errors.New("workout plan not found")
var ErrWorkoutPlanSlugAlreadyExists = errors.New("workout plan slug already exists")
var ErrWorkoutPlanDaysPerWeekConflict = errors.New("workout plan days per week conflicts with saved days")

type CreateWorkoutPlanInput struct {
	ActorUserID       int64
	Name              string
	Slug              string
	CategoryID        int64
	DaysPerWeek       uint8
	Description       string
	DifficultyLevelID *int64
	IsActive          bool
}

type UpdateWorkoutPlanInput struct {
	ActorUserID       int64
	PlanID            int64
	Name              string
	Slug              string
	CategoryID        int64
	DaysPerWeek       uint8
	Description       string
	DifficultyLevelID *int64
	IsActive          bool
}

type DeleteWorkoutPlanInput struct {
	ActorUserID int64
	PlanID      int64
}

type PatchWorkoutPlanInput struct {
	ActorUserID       int64
	PlanID            int64
	Name              *string
	Slug              *string
	CategoryID        *int64
	DaysPerWeek       *int
	Description       *string
	DifficultyLevelID *int64
	IsActive          *bool
}

func CreateWorkoutPlan(input CreateWorkoutPlanInput) (models.WorkoutPlan, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlan{}, ErrUserNotFound
		}
		return models.WorkoutPlan{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlan{}, ErrUserInactive
	}

	name := strings.TrimSpace(input.Name)
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	description := strings.TrimSpace(input.Description)

	if name == "" {
		return models.WorkoutPlan{}, errors.New("name is required")
	}
	if slug == "" {
		return models.WorkoutPlan{}, errors.New("slug is required")
	}
	if input.CategoryID <= 0 {
		return models.WorkoutPlan{}, ErrPlanCategoryNotFound
	}
	if input.DaysPerWeek == 0 {
		return models.WorkoutPlan{}, errors.New("days per week is required")
	}

	if exists, err := workoutPlanSlugExists(slug); err != nil {
		return models.WorkoutPlan{}, err
	} else if exists {
		return models.WorkoutPlan{}, ErrWorkoutPlanSlugAlreadyExists
	}

	if _, err := getPlanCategoryByID(input.CategoryID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlan{}, ErrPlanCategoryNotFound
		}
		return models.WorkoutPlan{}, err
	}

	if input.DifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*input.DifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return models.WorkoutPlan{}, ErrDifficultyLevelNotFound
			}
			return models.WorkoutPlan{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlan{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO workout_plans (
			name,
			slug,
			category_id,
			days_per_week,
			description,
			difficulty_level_id,
			is_active
		)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`, name, slug, input.CategoryID, input.DaysPerWeek, nullString(description), input.DifficultyLevelID, input.IsActive)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plans_slug") {
			return models.WorkoutPlan{}, ErrWorkoutPlanSlugAlreadyExists
		}
		return models.WorkoutPlan{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return models.WorkoutPlan{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlan{}, err
	}

	return getWorkoutPlanByID(insertID)
}

func UpdateWorkoutPlan(input UpdateWorkoutPlanInput) (WorkoutPlanDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDetail{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(input.PlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	name := strings.TrimSpace(input.Name)
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	description := strings.TrimSpace(input.Description)

	if name == "" {
		return WorkoutPlanDetail{}, errors.New("name is required")
	}
	if slug == "" {
		return WorkoutPlanDetail{}, errors.New("slug is required")
	}
	if input.CategoryID <= 0 {
		return WorkoutPlanDetail{}, ErrPlanCategoryNotFound
	}
	if input.DaysPerWeek == 0 {
		return WorkoutPlanDetail{}, errors.New("days per week is required")
	}

	existingDayCount, err := countWorkoutPlanDays(input.PlanID)
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	if existingDayCount > int(input.DaysPerWeek) {
		return WorkoutPlanDetail{}, fmt.Errorf("%w: plan has %d saved days but days_per_week is %d", ErrWorkoutPlanDaysPerWeekConflict, existingDayCount, input.DaysPerWeek)
	}

	if exists, err := workoutPlanSlugExistsExcept(slug, input.PlanID); err != nil {
		return WorkoutPlanDetail{}, err
	} else if exists {
		return WorkoutPlanDetail{}, ErrWorkoutPlanSlugAlreadyExists
	}

	if _, err := getPlanCategoryByID(input.CategoryID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrPlanCategoryNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	if input.DifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*input.DifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return WorkoutPlanDetail{}, ErrDifficultyLevelNotFound
			}
			return WorkoutPlanDetail{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plans
		SET name = ?, slug = ?, category_id = ?, days_per_week = ?, description = ?, difficulty_level_id = ?, is_active = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, name, slug, input.CategoryID, input.DaysPerWeek, nullString(description), input.DifficultyLevelID, input.IsActive, input.PlanID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plans_slug") {
			return WorkoutPlanDetail{}, ErrWorkoutPlanSlugAlreadyExists
		}
		return WorkoutPlanDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	if rowsAffected == 0 {
		return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDetail{}, err
	}

	return GetWorkoutPlanDetailByID(input.PlanID)
}

func PatchWorkoutPlan(input PatchWorkoutPlanInput) (WorkoutPlanDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDetail{}, ErrUserInactive
	}

	existing, err := GetWorkoutPlanDetailByID(input.PlanID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	newName := existing.Name
	if input.Name != nil {
		newName = strings.TrimSpace(*input.Name)
		if newName == "" {
			return WorkoutPlanDetail{}, errors.New("name is required")
		}
	}

	newSlug := existing.Slug
	if input.Slug != nil {
		newSlug = strings.ToLower(strings.TrimSpace(*input.Slug))
		if newSlug == "" {
			return WorkoutPlanDetail{}, errors.New("slug is required")
		}
	}

	newCategoryID := existing.CategoryID
	if input.CategoryID != nil {
		if *input.CategoryID <= 0 {
			return WorkoutPlanDetail{}, ErrPlanCategoryNotFound
		}
		newCategoryID = *input.CategoryID
	}

	newDaysPerWeek := int(existing.DaysPerWeek)
	if input.DaysPerWeek != nil {
		if *input.DaysPerWeek <= 0 {
			return WorkoutPlanDetail{}, errors.New("days per week is required")
		}
		newDaysPerWeek = *input.DaysPerWeek
	}

	existingDayCount, err := countWorkoutPlanDays(input.PlanID)
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	if existingDayCount > newDaysPerWeek {
		return WorkoutPlanDetail{}, fmt.Errorf("%w: plan has %d saved days but days_per_week is %d", ErrWorkoutPlanDaysPerWeekConflict, existingDayCount, newDaysPerWeek)
	}

	newDescription := existing.Description
	if input.Description != nil {
		newDescription = strings.TrimSpace(*input.Description)
	}

	newDifficultyLevelID := existing.DifficultyLevelID
	if input.DifficultyLevelID != nil {
		if *input.DifficultyLevelID <= 0 {
			return WorkoutPlanDetail{}, ErrDifficultyLevelNotFound
		}
		newDifficultyLevelID = input.DifficultyLevelID
	}

	newIsActive := existing.IsActive
	if input.IsActive != nil {
		newIsActive = *input.IsActive
	}

	if input.Name != nil || input.Slug != nil {
		if exists, err := workoutPlanSlugExistsExcept(newSlug, input.PlanID); err != nil {
			return WorkoutPlanDetail{}, err
		} else if exists {
			return WorkoutPlanDetail{}, ErrWorkoutPlanSlugAlreadyExists
		}
	}

	if newCategoryID <= 0 {
		return WorkoutPlanDetail{}, ErrPlanCategoryNotFound
	}

	if _, err := getPlanCategoryByID(newCategoryID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrPlanCategoryNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	if newDifficultyLevelID != nil {
		if _, err := getExerciseDifficultyLevelByID(*newDifficultyLevelID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return WorkoutPlanDetail{}, ErrDifficultyLevelNotFound
			}
			return WorkoutPlanDetail{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plans
		SET name = ?, slug = ?, category_id = ?, days_per_week = ?, description = ?, difficulty_level_id = ?, is_active = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, newName, newSlug, newCategoryID, newDaysPerWeek, nullString(newDescription), newDifficultyLevelID, newIsActive, input.PlanID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plans_slug") {
			return WorkoutPlanDetail{}, ErrWorkoutPlanSlugAlreadyExists
		}
		return WorkoutPlanDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	if rowsAffected == 0 {
		return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDetail{}, err
	}

	return GetWorkoutPlanDetailByID(input.PlanID)
}

func DeleteWorkoutPlan(input DeleteWorkoutPlanInput) (WorkoutPlanDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDetail{}, ErrUserInactive
	}

	plan, err := GetWorkoutPlanDetailByID(input.PlanID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	defer tx.Rollback()

	_, err = tx.Exec(`
		DELETE s
		FROM workout_sessions s
		WHERE s.user_plan_enrollment_id IN (
			SELECT upe.id
			FROM user_plan_enrollments upe
			WHERE upe.workout_plan_id = ?
		)
		OR s.workout_plan_day_id IN (
			SELECT wpd.id
			FROM workout_plan_days wpd
			WHERE wpd.workout_plan_id = ?
		)
	`, input.PlanID, input.PlanID)
	if err != nil {
		return WorkoutPlanDetail{}, err
	}

	_, err = tx.Exec(`
		DELETE FROM user_plan_enrollments
		WHERE workout_plan_id = ?
	`, input.PlanID)
	if err != nil {
		return WorkoutPlanDetail{}, err
	}

	result, err := tx.Exec(`
		DELETE FROM workout_plans
		WHERE id = ?
	`, input.PlanID)
	if err != nil {
		return WorkoutPlanDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDetail{}, err
	}
	if rowsAffected == 0 {
		return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDetail{}, err
	}

	plan.IsActive = false
	return plan, nil
}

type WorkoutPlanDetail struct {
	ID                int64                           `json:"id"`
	Name              string                          `json:"name"`
	Slug              string                          `json:"slug"`
	CategoryID        int64                           `json:"category_id"`
	Category          models.PlanCategory             `json:"category"`
	DaysPerWeek       uint8                           `json:"days_per_week"`
	Description       string                          `json:"description,omitempty"`
	DifficultyLevelID *int64                          `json:"difficulty_level_id,omitempty"`
	DifficultyLevel   *models.ExerciseDifficultyLevel `json:"difficulty_level,omitempty"`
	IsActive          bool                            `json:"is_active"`
	CreatedAt         time.Time                       `json:"created_at"`
	UpdatedAt         time.Time                       `json:"updated_at"`
}

func GetWorkoutPlanDetailByID(id int64) (WorkoutPlanDetail, error) {
	row := config.DB.QueryRow(`
		SELECT
			p.id,
			p.name,
			p.slug,
			p.category_id,
			p.days_per_week,
			COALESCE(p.description, ''),
			p.difficulty_level_id,
			p.is_active,
			p.created_at,
			p.updated_at,
			c.id,
			c.code,
			c.name,
			c.created_at,
			d.id,
			d.code,
			d.name,
			d.created_at
		FROM workout_plans p
		INNER JOIN plan_categories c ON c.id = p.category_id
		LEFT JOIN exercise_difficulty_levels d ON d.id = p.difficulty_level_id
		WHERE p.id = ?
		LIMIT 1
	`, id)

	var plan WorkoutPlanDetail
	var description sql.NullString
	var difficultyLevelID sql.NullInt64
	var difficultyID sql.NullInt64
	var difficultyCode sql.NullString
	var difficultyName sql.NullString
	var difficultyCreatedAt sql.NullTime
	if err := row.Scan(
		&plan.ID,
		&plan.Name,
		&plan.Slug,
		&plan.CategoryID,
		&plan.DaysPerWeek,
		&description,
		&difficultyLevelID,
		&plan.IsActive,
		&plan.CreatedAt,
		&plan.UpdatedAt,
		&plan.Category.ID,
		&plan.Category.Code,
		&plan.Category.Name,
		&plan.Category.CreatedAt,
		&difficultyID,
		&difficultyCode,
		&difficultyName,
		&difficultyCreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDetail{}, err
	}

	if description.Valid {
		plan.Description = description.String
	}
	if difficultyLevelID.Valid {
		plan.DifficultyLevelID = &difficultyLevelID.Int64
		if difficultyID.Valid && difficultyCode.Valid && difficultyName.Valid && difficultyCreatedAt.Valid {
			plan.DifficultyLevel = &models.ExerciseDifficultyLevel{
				ID:        difficultyID.Int64,
				Code:      difficultyCode.String,
				Name:      difficultyName.String,
				CreatedAt: difficultyCreatedAt.Time,
			}
		}
	}

	return plan, nil
}

func countWorkoutPlanDays(planID int64) (int, error) {
	var count int
	if err := config.DB.QueryRow(`
		SELECT COUNT(*)
		FROM workout_plan_days
		WHERE workout_plan_id = ?
	`, planID).Scan(&count); err != nil {
		return 0, err
	}
	return count, nil
}

func syncWorkoutPlanDaysPerWeekToSavedDays(planID int64, savedDayCount int) error {
	if savedDayCount <= 0 {
		return nil
	}
	_, err := config.DB.Exec(`
		UPDATE workout_plans
		SET days_per_week = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
		  AND days_per_week <> ?
	`, savedDayCount, planID, savedDayCount)
	return err
}

func ListPlanCategoriesOrError() ([]models.PlanCategory, error) {
	return ListPlanCategories()
}

func getPlanCategoryByID(id int64) (models.PlanCategory, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM plan_categories
		WHERE id = ?
	`, id)

	var category models.PlanCategory
	if err := row.Scan(&category.ID, &category.Code, &category.Name, &category.CreatedAt); err != nil {
		return models.PlanCategory{}, err
	}

	return category, nil
}

func workoutPlanSlugExists(slug string) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plans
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

func workoutPlanSlugExistsExcept(slug string, planID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plans
		WHERE slug = ? AND id <> ?
		LIMIT 1
	`, slug, planID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func getWorkoutPlanByID(id int64) (models.WorkoutPlan, error) {
	row := config.DB.QueryRow(`
		SELECT id, name, slug, category_id, days_per_week, COALESCE(description, ''), difficulty_level_id, is_active, created_at, updated_at
		FROM workout_plans
		WHERE id = ?
	`, id)

	var plan models.WorkoutPlan
	var description sql.NullString
	var difficultyLevelID sql.NullInt64
	if err := row.Scan(
		&plan.ID,
		&plan.Name,
		&plan.Slug,
		&plan.CategoryID,
		&plan.DaysPerWeek,
		&description,
		&difficultyLevelID,
		&plan.IsActive,
		&plan.CreatedAt,
		&plan.UpdatedAt,
	); err != nil {
		return models.WorkoutPlan{}, err
	}

	if description.Valid {
		plan.Description = description.String
	}
	if difficultyLevelID.Valid {
		plan.DifficultyLevelID = &difficultyLevelID.Int64
	}

	return plan, nil
}
