package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrWorkoutPlanDayNotFound = errors.New("workout plan day not found")
var ErrWorkoutPlanDayAlreadyExists = errors.New("workout plan day already exists")
var ErrWorkoutPlanDayLimitExceeded = errors.New("workout plan day exceeds plan days per week")

func ListWorkoutPlanDays(planID int64) ([]models.WorkoutPlanDay, error) {
	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return nil, ErrWorkoutPlanNotFound
		}
		return nil, err
	}

	rows, err := config.DB.Query(`
		SELECT id, workout_plan_id, day_number, title, COALESCE(description, ''), created_at
		FROM workout_plan_days
		WHERE workout_plan_id = ?
		ORDER BY day_number ASC, id ASC
	`, planID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	days := make([]models.WorkoutPlanDay, 0)
	for rows.Next() {
		var day models.WorkoutPlanDay
		if err := rows.Scan(&day.ID, &day.WorkoutPlanID, &day.DayNumber, &day.Title, &day.Description, &day.CreatedAt); err != nil {
			return nil, err
		}
		days = append(days, day)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return days, nil
}

func GetWorkoutPlanDay(planID, dayID int64) (models.WorkoutPlanDay, error) {
	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, workout_plan_id, day_number, title, COALESCE(description, ''), created_at
		FROM workout_plan_days
		WHERE id = ? AND workout_plan_id = ?
		LIMIT 1
	`, dayID, planID)

	var day models.WorkoutPlanDay
	if err := row.Scan(&day.ID, &day.WorkoutPlanID, &day.DayNumber, &day.Title, &day.Description, &day.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	return day, nil
}

func CreateWorkoutPlanDay(actorUserID, planID int64, dayNumber uint8, title, description string) (models.WorkoutPlanDay, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrUserNotFound
		}
		return models.WorkoutPlanDay{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDay{}, ErrUserInactive
	}

	plan, err := GetWorkoutPlanDetailByID(planID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	title = strings.TrimSpace(title)
	description = strings.TrimSpace(description)
	if dayNumber == 0 {
		return models.WorkoutPlanDay{}, errors.New("day number is required")
	}
	if title == "" {
		return models.WorkoutPlanDay{}, errors.New("title is required")
	}
	if int(dayNumber) > int(plan.DaysPerWeek) {
		return models.WorkoutPlanDay{}, fmt.Errorf("%w: day number %d exceeds the plan days_per_week of %d", ErrWorkoutPlanDayLimitExceeded, dayNumber, plan.DaysPerWeek)
	}

	if exists, err := workoutPlanDayExists(planID, dayNumber); err != nil {
		return models.WorkoutPlanDay{}, err
	} else if exists {
		return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
	}
	if dayCount, err := countWorkoutPlanDays(planID); err != nil {
		return models.WorkoutPlanDay{}, err
	} else if dayCount >= int(plan.DaysPerWeek) {
		return models.WorkoutPlanDay{}, fmt.Errorf("%w: plan already has %d saved days and days_per_week is %d", ErrWorkoutPlanDayLimitExceeded, dayCount, plan.DaysPerWeek)
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO workout_plan_days (workout_plan_id, day_number, title, description)
		VALUES (?, ?, ?, ?)
	`, planID, dayNumber, title, nullString(description))
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_days_plan_day") {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
		}
		return models.WorkoutPlanDay{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDay{}, err
	}

	return getWorkoutPlanDayByID(insertID)
}

func UpdateWorkoutPlanDay(actorUserID, planID, dayID int64, dayNumber uint8, title, description string) (models.WorkoutPlanDay, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrUserNotFound
		}
		return models.WorkoutPlanDay{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDay{}, ErrUserInactive
	}

	plan, err := GetWorkoutPlanDetailByID(planID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	existing, err := GetWorkoutPlanDay(planID, dayID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	title = strings.TrimSpace(title)
	description = strings.TrimSpace(description)
	if dayNumber == 0 {
		return models.WorkoutPlanDay{}, errors.New("day number is required")
	}
	if title == "" {
		return models.WorkoutPlanDay{}, errors.New("title is required")
	}
	if int(dayNumber) > int(plan.DaysPerWeek) {
		return models.WorkoutPlanDay{}, fmt.Errorf("%w: day number %d exceeds the plan days_per_week of %d", ErrWorkoutPlanDayLimitExceeded, dayNumber, plan.DaysPerWeek)
	}

	if dayNumber != existing.DayNumber {
		if exists, err := workoutPlanDayExistsExcept(planID, dayNumber, dayID); err != nil {
			return models.WorkoutPlanDay{}, err
		} else if exists {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_days
		SET day_number = ?, title = ?, description = ?
		WHERE id = ? AND workout_plan_id = ?
	`, dayNumber, title, nullString(description), dayID, planID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_days_plan_day_number") {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
		}
		return models.WorkoutPlanDay{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDay{}, err
	}

	return GetWorkoutPlanDay(planID, dayID)
}

func PatchWorkoutPlanDay(actorUserID, planID, dayID int64, dayNumber *int, title, description *string) (models.WorkoutPlanDay, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrUserNotFound
		}
		return models.WorkoutPlanDay{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDay{}, ErrUserInactive
	}

	plan, err := GetWorkoutPlanDetailByID(planID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	existing, err := GetWorkoutPlanDay(planID, dayID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	hasField := false

	newDayNumber := int(existing.DayNumber)
	if dayNumber != nil {
		hasField = true
		if *dayNumber <= 0 {
			return models.WorkoutPlanDay{}, errors.New("day number is required")
		}
		newDayNumber = *dayNumber
	}

	newTitle := existing.Title
	if title != nil {
		hasField = true
		newTitle = strings.TrimSpace(*title)
		if newTitle == "" {
			return models.WorkoutPlanDay{}, errors.New("title is required")
		}
	}

	newDescription := existing.Description
	if description != nil {
		hasField = true
		newDescription = strings.TrimSpace(*description)
	}

	if !hasField {
		return models.WorkoutPlanDay{}, errors.New("at least one field must be provided")
	}
	if newDayNumber > int(plan.DaysPerWeek) {
		return models.WorkoutPlanDay{}, fmt.Errorf("%w: day number %d exceeds the plan days_per_week of %d", ErrWorkoutPlanDayLimitExceeded, newDayNumber, plan.DaysPerWeek)
	}

	if newDayNumber != int(existing.DayNumber) {
		if exists, err := workoutPlanDayExistsExcept(planID, uint8(newDayNumber), dayID); err != nil {
			return models.WorkoutPlanDay{}, err
		} else if exists {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_days
		SET day_number = ?, title = ?, description = ?
		WHERE id = ? AND workout_plan_id = ?
	`, newDayNumber, newTitle, nullString(newDescription), dayID, planID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_days_plan_day_number") {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayAlreadyExists
		}
		return models.WorkoutPlanDay{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDay{}, err
	}

	return GetWorkoutPlanDay(planID, dayID)
}

func DeleteWorkoutPlanDay(actorUserID, planID, dayID int64) (models.WorkoutPlanDay, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrUserNotFound
		}
		return models.WorkoutPlanDay{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDay{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	existing, err := GetWorkoutPlanDay(planID, dayID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	// Check if any users have ACTIVE enrollments in this plan
	var activeEnrollmentCount int64
	err = config.DB.QueryRow(`
		SELECT COUNT(*) FROM user_plan_enrollments
		WHERE workout_plan_id = ? AND status = 'active' AND ended_on IS NULL
	`, planID).Scan(&activeEnrollmentCount)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return models.WorkoutPlanDay{}, err
	}
	if activeEnrollmentCount > 0 {
		return models.WorkoutPlanDay{}, errors.New("cannot delete a day from a plan that has active users enrolled")
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM workout_plan_days
		WHERE id = ? AND workout_plan_id = ?
	`, dayID, planID)
	if err != nil {
		if strings.Contains(err.Error(), "foreign key constraint") {
			return models.WorkoutPlanDay{}, errors.New("cannot delete a day from a plan that has active users enrolled")
		}
		return models.WorkoutPlanDay{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDay{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDay{}, err
	}

	return existing, nil
}

func workoutPlanDayExists(planID int64, dayNumber uint8) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_days
		WHERE workout_plan_id = ? AND day_number = ?
		LIMIT 1
	`, planID, dayNumber).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func workoutPlanDayExistsExcept(planID int64, dayNumber uint8, dayID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_days
		WHERE workout_plan_id = ? AND day_number = ? AND id <> ?
		LIMIT 1
	`, planID, dayNumber, dayID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func getWorkoutPlanDayByID(id int64) (models.WorkoutPlanDay, error) {
	row := config.DB.QueryRow(`
		SELECT id, workout_plan_id, day_number, title, COALESCE(description, ''), created_at
		FROM workout_plan_days
		WHERE id = ?
	`, id)

	var day models.WorkoutPlanDay
	if err := row.Scan(&day.ID, &day.WorkoutPlanID, &day.DayNumber, &day.Title, &day.Description, &day.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDay{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDay{}, err
	}

	return day, nil
}
