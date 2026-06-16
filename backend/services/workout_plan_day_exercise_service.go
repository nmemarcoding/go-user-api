package services

import (
	"database/sql"
	"errors"
	"math"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrWorkoutPlanDayExerciseNotFound = errors.New("workout plan day exercise not found")
var ErrWorkoutPlanDayExerciseAlreadyExists = errors.New("workout plan day exercise already exists")
var ErrWorkoutPlanDayExerciseReorderMismatch = errors.New("workout plan day exercise reorder mismatch")
var ErrWorkoutPlanDayExerciseSetAlreadyExists = errors.New("workout plan day exercise set already exists")
var ErrWorkoutPlanDayExerciseSetNotFound = errors.New("workout plan day exercise set not found")

type WorkoutPlanDayExerciseDetail struct {
	ID                 int64                              `json:"id"`
	WorkoutPlanDayID   int64                              `json:"workout_plan_day_id"`
	OrderIndex         int                                `json:"order_index"`
	Notes              string                             `json:"notes,omitempty"`
	DefaultRestSeconds *uint                              `json:"default_rest_seconds,omitempty"`
	Exercise           ExerciseCatalogItem                `json:"exercise"`
	TargetSets         []models.WorkoutPlanDayExerciseSet `json:"target_sets"`
	TargetSetSummary   WorkoutPlanDayExerciseSetSummary   `json:"target_set_summary"`
	CreatedAt          time.Time                          `json:"created_at"`
}

type WorkoutPlanDayExerciseSetSummary struct {
	SetCount          int      `json:"set_count"`
	TargetRepsMin     *uint16  `json:"target_reps_min,omitempty"`
	TargetRepsMax     *uint16  `json:"target_reps_max,omitempty"`
	TargetWeightValue *float64 `json:"target_weight_value,omitempty"`
	TargetWeightUnit  string   `json:"target_weight_unit,omitempty"`
	RestSeconds       *uint    `json:"rest_seconds,omitempty"`
}

func ListWorkoutPlanDayExercises(planID, dayID int64) ([]WorkoutPlanDayExerciseDetail, error) {
	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return nil, ErrWorkoutPlanNotFound
		}
		return nil, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return nil, ErrWorkoutPlanDayNotFound
		}
		return nil, err
	}

	rows, err := config.DB.Query(`
		SELECT id, workout_plan_day_id, exercise_id, order_index, COALESCE(notes, ''), default_rest_seconds, created_at
		FROM workout_plan_day_exercises
		WHERE workout_plan_day_id = ?
		ORDER BY order_index ASC, id ASC
	`, dayID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]WorkoutPlanDayExerciseDetail, 0)
	for rows.Next() {
		var item WorkoutPlanDayExerciseDetail
		var notes string
		var defaultRestSeconds sql.NullInt64
		var exerciseID int64

		if err := rows.Scan(&item.ID, &item.WorkoutPlanDayID, &exerciseID, &item.OrderIndex, &notes, &defaultRestSeconds, &item.CreatedAt); err != nil {
			return nil, err
		}

		item.Notes = strings.TrimSpace(notes)
		if defaultRestSeconds.Valid && defaultRestSeconds.Int64 > 0 {
			value := uint(defaultRestSeconds.Int64)
			item.DefaultRestSeconds = &value
		}

		exercise, err := getExerciseCatalogItemByID(exerciseID)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return nil, ErrExerciseNotFound
			}
			return nil, err
		}
		item.Exercise = exercise

		sets, err := listWorkoutPlanDayExerciseSets(item.ID)
		if err != nil {
			return nil, err
		}
		item.TargetSets = sets
		item.TargetSetSummary = summarizeWorkoutPlanDayExerciseSets(sets)

		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID int64) (WorkoutPlanDayExerciseDetail, error) {
	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, workout_plan_day_id, exercise_id, order_index, COALESCE(notes, ''), default_rest_seconds, created_at
		FROM workout_plan_day_exercises
		WHERE id = ? AND workout_plan_day_id = ?
		LIMIT 1
	`, workoutPlanDayExerciseID, dayID)

	var item WorkoutPlanDayExerciseDetail
	var notes string
	var defaultRestSeconds sql.NullInt64
	var exerciseID int64
	if err := row.Scan(&item.ID, &item.WorkoutPlanDayID, &exerciseID, &item.OrderIndex, &notes, &defaultRestSeconds, &item.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	item.Notes = strings.TrimSpace(notes)
	if defaultRestSeconds.Valid && defaultRestSeconds.Int64 > 0 {
		value := uint(defaultRestSeconds.Int64)
		item.DefaultRestSeconds = &value
	}

	exercise, err := getExerciseCatalogItemByID(exerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	item.Exercise = exercise

	sets, err := listWorkoutPlanDayExerciseSets(item.ID)
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	item.TargetSets = sets
	item.TargetSetSummary = summarizeWorkoutPlanDayExerciseSets(sets)

	return item, nil
}

func CreateWorkoutPlanDayExercise(actorUserID, planID, dayID, exerciseID int64, orderIndex int, notes string, defaultRestSeconds *uint) (WorkoutPlanDayExerciseDetail, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDayExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	exercise, err := getExerciseCatalogItemByID(exerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if exerciseID != exercise.ID {
		return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
	}

	if exists, err := workoutPlanDayExerciseOrderExists(dayID, orderIndex); err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	} else if exists {
		return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO workout_plan_day_exercises (
			workout_plan_day_id,
			exercise_id,
			order_index,
			notes,
			default_rest_seconds
		)
		VALUES (?, ?, ?, ?, ?)
	`, dayID, exerciseID, orderIndex, nullString(notes), nullUint(defaultRestSeconds))
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercises_day_order") {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	return getWorkoutPlanDayExerciseDetailByID(insertID, exercise)
}

func UpdateWorkoutPlanDayExercise(actorUserID, planID, dayID, workoutPlanDayExerciseID, exerciseID int64, orderIndex int, notes string, defaultRestSeconds *uint) (WorkoutPlanDayExerciseDetail, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDayExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	existing, err := GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	exercise, err := getExerciseCatalogItemByID(exerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if exerciseID != exercise.ID {
		return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
	}

	if orderIndex != existing.OrderIndex {
		if exists, err := workoutPlanDayExerciseOrderExistsExcept(dayID, orderIndex, workoutPlanDayExerciseID); err != nil {
			return WorkoutPlanDayExerciseDetail{}, err
		} else if exists {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_day_exercises
		SET exercise_id = ?, order_index = ?, notes = ?, default_rest_seconds = ?
		WHERE id = ? AND workout_plan_day_id = ?
	`, exerciseID, orderIndex, nullString(notes), nullUint(defaultRestSeconds), workoutPlanDayExerciseID, dayID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercises_day_order") {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		refreshed, refreshErr := GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
		if refreshErr != nil {
			if errors.Is(refreshErr, ErrWorkoutPlanDayExerciseNotFound) {
				return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
			}
			return WorkoutPlanDayExerciseDetail{}, refreshErr
		}
		if err := tx.Commit(); err != nil {
			return WorkoutPlanDayExerciseDetail{}, err
		}
		return refreshed, nil
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	return GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
}

type PatchWorkoutPlanDayExerciseInput struct {
	ActorUserID              int64
	PlanID                   int64
	DayID                    int64
	WorkoutPlanDayExerciseID int64
	ExerciseID               *int64
	OrderIndex               *int
	Notes                    *string
	DefaultRestSeconds       *uint
}

func PatchWorkoutPlanDayExercise(input PatchWorkoutPlanDayExerciseInput) (WorkoutPlanDayExerciseDetail, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDayExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(input.PlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if _, err := GetWorkoutPlanDay(input.PlanID, input.DayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	existing, err := GetWorkoutPlanDayExercise(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	hasField := false

	newExerciseID := existing.Exercise.ID
	if input.ExerciseID != nil {
		hasField = true
		if *input.ExerciseID <= 0 {
			return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
		}
		newExerciseID = *input.ExerciseID
	}

	newOrderIndex := existing.OrderIndex
	if input.OrderIndex != nil {
		hasField = true
		if *input.OrderIndex <= 0 {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
		newOrderIndex = *input.OrderIndex
	}

	newNotes := existing.Notes
	if input.Notes != nil {
		hasField = true
		newNotes = strings.TrimSpace(*input.Notes)
	}

	newDefaultRestSeconds := existing.DefaultRestSeconds
	if input.DefaultRestSeconds != nil {
		hasField = true
		if *input.DefaultRestSeconds == 0 {
			return WorkoutPlanDayExerciseDetail{}, errors.New("default rest seconds must be a positive integer")
		}
		newDefaultRestSeconds = input.DefaultRestSeconds
	}

	if !hasField {
		return WorkoutPlanDayExerciseDetail{}, errors.New("at least one field must be provided")
	}

	exercise, err := getExerciseCatalogItemByID(newExerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if newOrderIndex != existing.OrderIndex {
		if exists, err := workoutPlanDayExerciseOrderExistsExcept(input.DayID, newOrderIndex, input.WorkoutPlanDayExerciseID); err != nil {
			return WorkoutPlanDayExerciseDetail{}, err
		} else if exists {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_day_exercises
		SET exercise_id = ?, order_index = ?, notes = ?, default_rest_seconds = ?
		WHERE id = ? AND workout_plan_day_id = ?
	`, newExerciseID, newOrderIndex, nullString(newNotes), nullUint(newDefaultRestSeconds), input.WorkoutPlanDayExerciseID, input.DayID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercises_day_order") {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseAlreadyExists
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		if err := tx.Commit(); err != nil {
			return WorkoutPlanDayExerciseDetail{}, err
		}

		refreshed, refreshErr := GetWorkoutPlanDayExercise(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID)
		if refreshErr != nil {
			if errors.Is(refreshErr, ErrWorkoutPlanDayExerciseNotFound) {
				return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
			}
			return WorkoutPlanDayExerciseDetail{}, refreshErr
		}
		return refreshed, nil
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	return getWorkoutPlanDayExerciseDetailByID(input.WorkoutPlanDayExerciseID, exercise)
}

func DeleteWorkoutPlanDayExercise(actorUserID, planID, dayID, workoutPlanDayExerciseID int64) (WorkoutPlanDayExerciseDetail, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrUserNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if !actor.IsActive {
		return WorkoutPlanDayExerciseDetail{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	existing, err := GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM workout_plan_day_exercises
		WHERE id = ? AND workout_plan_day_id = ?
	`, workoutPlanDayExerciseID, dayID)
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	if rowsAffected == 0 {
		return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
	}

	if err := tx.Commit(); err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}

	return existing, nil
}

func GetWorkoutPlanDayExerciseSets(planID, dayID, workoutPlanDayExerciseID int64) ([]models.WorkoutPlanDayExerciseSet, WorkoutPlanDayExerciseSetSummary, error) {
	exercise, err := GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
	if err != nil {
		return nil, WorkoutPlanDayExerciseSetSummary{}, err
	}

	return exercise.TargetSets, exercise.TargetSetSummary, nil
}

func GetWorkoutPlanDayExerciseSet(planID, dayID, workoutPlanDayExerciseID, setID int64) (models.WorkoutPlanDayExerciseSet, error) {
	exercise, err := GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	set, err := getWorkoutPlanDayExerciseSetByID(setID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseSetNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	if set.WorkoutPlanDayExerciseID != exercise.ID {
		return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseSetNotFound
	}

	return set, nil
}

type UpdateWorkoutPlanDayExerciseSetInput struct {
	ActorUserID              int64
	PlanID                   int64
	DayID                    int64
	WorkoutPlanDayExerciseID int64
	PlanSetID                int64
	SetNumber                uint8
	TargetRepsMin            *uint16
	TargetRepsMax            *uint16
	TargetWeightValue        *float64
	TargetWeightUnit         *string
	RestSeconds              *uint
}

func UpdateWorkoutPlanDayExerciseSet(input UpdateWorkoutPlanDayExerciseSetInput) (models.WorkoutPlanDayExerciseSet, WorkoutPlanDayExerciseSetSummary, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(input.PlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if _, err := GetWorkoutPlanDay(input.PlanID, input.DayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	exercise, err := GetWorkoutPlanDayExercise(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	_, err = GetWorkoutPlanDayExerciseSet(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID, input.PlanSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseSetNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if exists, err := workoutPlanDayExerciseSetNumberExistsExcept(input.WorkoutPlanDayExerciseID, input.SetNumber, input.PlanSetID); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	} else if exists {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_day_exercise_sets
		SET set_number = ?, target_reps_min = ?, target_reps_max = ?, target_weight_value = ?, target_weight_unit = ?, rest_seconds = ?
		WHERE id = ? AND workout_plan_day_exercise_id = ?
	`, input.SetNumber, nullUint16(input.TargetRepsMin), nullUint16(input.TargetRepsMax), nullFloat64(input.TargetWeightValue), nullStringPtr(input.TargetWeightUnit), nullUint(input.RestSeconds), input.PlanSetID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercise_sets_exercise_set") {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	set, err := getWorkoutPlanDayExerciseSetByID(input.PlanSetID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	sets, err := listWorkoutPlanDayExerciseSets(exercise.ID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	return set, summarizeWorkoutPlanDayExerciseSets(sets), nil
}

type PatchWorkoutPlanDayExerciseSetInput struct {
	ActorUserID              int64
	PlanID                   int64
	DayID                    int64
	WorkoutPlanDayExerciseID int64
	PlanSetID                int64
	SetNumber                *uint8
	TargetRepsMin            *uint16
	TargetRepsMax            *uint16
	TargetWeightValue        *float64
	TargetWeightUnit         *string
	RestSeconds              *uint
}

func PatchWorkoutPlanDayExerciseSet(input PatchWorkoutPlanDayExerciseSetInput) (models.WorkoutPlanDayExerciseSet, WorkoutPlanDayExerciseSetSummary, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(input.PlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if _, err := GetWorkoutPlanDay(input.PlanID, input.DayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	_, err = GetWorkoutPlanDayExercise(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	existing, err := GetWorkoutPlanDayExerciseSet(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID, input.PlanSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseSetNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	newSetNumber := existing.SetNumber
	if input.SetNumber != nil {
		if *input.SetNumber == 0 {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
		}
		newSetNumber = *input.SetNumber
	}

	newRepsMin := existing.TargetRepsMin
	if input.TargetRepsMin != nil {
		if *input.TargetRepsMin == 0 {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("target reps min must be a positive integer")
		}
		newRepsMin = input.TargetRepsMin
	}

	newRepsMax := existing.TargetRepsMax
	if input.TargetRepsMax != nil {
		if *input.TargetRepsMax == 0 {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("target reps max must be a positive integer")
		}
		newRepsMax = input.TargetRepsMax
	}

	if newRepsMin != nil && newRepsMax != nil && *newRepsMin > *newRepsMax {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("target reps min cannot be greater than target reps max")
	}

	newWeightValue := existing.TargetWeightValue
	if input.TargetWeightValue != nil {
		if *input.TargetWeightValue <= 0 {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("target weight value must be a positive number")
		}
		newWeightValue = input.TargetWeightValue
	}

	newWeightUnit := existing.TargetWeightUnit
	if input.TargetWeightUnit != nil {
		trimmed := strings.TrimSpace(*input.TargetWeightUnit)
		newWeightUnit = trimmed
	}

	if newWeightValue != nil && strings.TrimSpace(newWeightUnit) == "" {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("target weight unit is required when target weight value is present")
	}

	newRestSeconds := existing.RestSeconds
	if input.RestSeconds != nil {
		if *input.RestSeconds == 0 {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, errors.New("rest seconds must be a positive integer")
		}
		newRestSeconds = input.RestSeconds
	}

	if newSetNumber != existing.SetNumber {
		if exists, err := workoutPlanDayExerciseSetNumberExistsExcept(input.WorkoutPlanDayExerciseID, newSetNumber, input.PlanSetID); err != nil {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
		} else if exists {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE workout_plan_day_exercise_sets
		SET set_number = ?, target_reps_min = ?, target_reps_max = ?, target_weight_value = ?, target_weight_unit = ?, rest_seconds = ?
		WHERE id = ? AND workout_plan_day_exercise_id = ?
	`, newSetNumber, nullUint16(newRepsMin), nullUint16(newRepsMax), nullFloat64(newWeightValue), nullString(newWeightUnit), nullUint(newRestSeconds), input.PlanSetID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercise_sets_exercise_set") {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	set, err := getWorkoutPlanDayExerciseSetByID(input.PlanSetID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	sets, err := listWorkoutPlanDayExerciseSets(input.WorkoutPlanDayExerciseID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	return set, summarizeWorkoutPlanDayExerciseSets(sets), nil
}

func DeleteWorkoutPlanDayExerciseSet(actorUserID, planID, dayID, workoutPlanDayExerciseID, planSetID int64) (models.WorkoutPlanDayExerciseSet, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDayExerciseSet{}, ErrUserNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDayExerciseSet{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	_, err = GetWorkoutPlanDayExercise(planID, dayID, workoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	existing, err := GetWorkoutPlanDayExerciseSet(planID, dayID, workoutPlanDayExerciseID, planSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseSetNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseSetNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM workout_plan_day_exercise_sets
		WHERE id = ? AND workout_plan_day_exercise_id = ?
	`, planSetID, workoutPlanDayExerciseID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, err
	}
	if rowsAffected == 0 {
		return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseSetNotFound
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	return existing, nil
}

type CreateWorkoutPlanDayExerciseSetInput struct {
	ActorUserID              int64
	PlanID                   int64
	DayID                    int64
	WorkoutPlanDayExerciseID int64
	SetNumber                uint8
	TargetRepsMin            *uint16
	TargetRepsMax            *uint16
	TargetWeightValue        *float64
	TargetWeightUnit         *string
	RestSeconds              *uint
}

func CreateWorkoutPlanDayExerciseSet(input CreateWorkoutPlanDayExerciseSetInput) (models.WorkoutPlanDayExerciseSet, WorkoutPlanDayExerciseSetSummary, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	if !actor.IsActive {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(input.PlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if _, err := GetWorkoutPlanDay(input.PlanID, input.DayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	exercise, err := GetWorkoutPlanDayExercise(input.PlanID, input.DayID, input.WorkoutPlanDayExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayExerciseNotFound) {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if exists, err := workoutPlanDayExerciseSetNumberExists(input.WorkoutPlanDayExerciseID, input.SetNumber); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	} else if exists {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO workout_plan_day_exercise_sets (
			workout_plan_day_exercise_id,
			set_number,
			target_reps_min,
			target_reps_max,
			target_weight_value,
			target_weight_unit,
			rest_seconds
		)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`, input.WorkoutPlanDayExerciseID, input.SetNumber, nullUint16(input.TargetRepsMin), nullUint16(input.TargetRepsMax), nullFloat64(input.TargetWeightValue), nullStringPtr(input.TargetWeightUnit), nullUint(input.RestSeconds))
	if err != nil {
		if strings.Contains(err.Error(), "uq_workout_plan_day_exercise_sets_exercise_set") {
			return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, ErrWorkoutPlanDayExerciseSetAlreadyExists
		}
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	if err := tx.Commit(); err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	set, err := getWorkoutPlanDayExerciseSetByID(insertID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	sets, err := listWorkoutPlanDayExerciseSets(exercise.ID)
	if err != nil {
		return models.WorkoutPlanDayExerciseSet{}, WorkoutPlanDayExerciseSetSummary{}, err
	}

	return set, summarizeWorkoutPlanDayExerciseSets(sets), nil
}

type ReorderWorkoutPlanDayExerciseItem struct {
	ID         int64
	OrderIndex int
}

func ReorderWorkoutPlanDayExercises(actorUserID, planID, dayID int64, items []ReorderWorkoutPlanDayExerciseItem) ([]WorkoutPlanDayExerciseDetail, error) {
	actor, err := GetUserByID(actorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	if !actor.IsActive {
		return nil, ErrUserInactive
	}

	if _, err := GetWorkoutPlanDetailByID(planID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return nil, ErrWorkoutPlanNotFound
		}
		return nil, err
	}

	if _, err := GetWorkoutPlanDay(planID, dayID); err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return nil, ErrWorkoutPlanDayNotFound
		}
		return nil, err
	}

	currentItems, err := ListWorkoutPlanDayExercises(planID, dayID)
	if err != nil {
		return nil, err
	}
	if len(items) != len(currentItems) {
		return nil, ErrWorkoutPlanDayExerciseReorderMismatch
	}

	currentByID := make(map[int64]WorkoutPlanDayExerciseDetail, len(currentItems))
	for _, item := range currentItems {
		currentByID[item.ID] = item
	}

	seenIDs := make(map[int64]struct{}, len(items))
	seenOrderIndexes := make(map[int]struct{}, len(items))
	for _, item := range items {
		if item.ID <= 0 || item.OrderIndex <= 0 {
			return nil, ErrWorkoutPlanDayExerciseReorderMismatch
		}
		if _, ok := seenIDs[item.ID]; ok {
			return nil, ErrWorkoutPlanDayExerciseReorderMismatch
		}
		seenIDs[item.ID] = struct{}{}
		if _, ok := seenOrderIndexes[item.OrderIndex]; ok {
			return nil, ErrWorkoutPlanDayExerciseReorderMismatch
		}
		seenOrderIndexes[item.OrderIndex] = struct{}{}
		if _, ok := currentByID[item.ID]; !ok {
			return nil, ErrWorkoutPlanDayExerciseNotFound
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	offset := len(items) + 1000
	if _, err := tx.Exec(`
		UPDATE workout_plan_day_exercises
		SET order_index = order_index + ?
		WHERE workout_plan_day_id = ?
	`, offset, dayID); err != nil {
		return nil, err
	}

	for _, item := range items {
		if _, err := tx.Exec(`
			UPDATE workout_plan_day_exercises
			SET order_index = ?
			WHERE id = ? AND workout_plan_day_id = ?
		`, item.OrderIndex, item.ID, dayID); err != nil {
			if strings.Contains(err.Error(), "uq_workout_plan_day_exercises_day_order") {
				return nil, ErrWorkoutPlanDayExerciseAlreadyExists
			}
			return nil, err
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	return ListWorkoutPlanDayExercises(planID, dayID)
}

func listWorkoutPlanDayExerciseSets(workoutPlanDayExerciseID int64) ([]models.WorkoutPlanDayExerciseSet, error) {
	rows, err := config.DB.Query(`
		SELECT id, workout_plan_day_exercise_id, set_number, target_reps_min, target_reps_max, target_weight_value, target_weight_unit, rest_seconds, created_at
		FROM workout_plan_day_exercise_sets
		WHERE workout_plan_day_exercise_id = ?
		ORDER BY set_number ASC, id ASC
	`, workoutPlanDayExerciseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	sets := make([]models.WorkoutPlanDayExerciseSet, 0)
	for rows.Next() {
		var item models.WorkoutPlanDayExerciseSet
		var repsMin sql.NullInt64
		var repsMax sql.NullInt64
		var weightValue sql.NullFloat64
		var weightUnit sql.NullString
		var restSeconds sql.NullInt64

		if err := rows.Scan(&item.ID, &item.WorkoutPlanDayExerciseID, &item.SetNumber, &repsMin, &repsMax, &weightValue, &weightUnit, &restSeconds, &item.CreatedAt); err != nil {
			return nil, err
		}

		if repsMin.Valid {
			value := uint16(repsMin.Int64)
			item.TargetRepsMin = &value
		}
		if repsMax.Valid {
			value := uint16(repsMax.Int64)
			item.TargetRepsMax = &value
		}
		if weightValue.Valid {
			value := weightValue.Float64
			item.TargetWeightValue = &value
		}
		if weightUnit.Valid {
			item.TargetWeightUnit = strings.TrimSpace(weightUnit.String)
		}
		if restSeconds.Valid && restSeconds.Int64 > 0 {
			value := uint(restSeconds.Int64)
			item.RestSeconds = &value
		}

		sets = append(sets, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return sets, nil
}

func getWorkoutPlanDayExerciseSetByID(id int64) (models.WorkoutPlanDayExerciseSet, error) {
	row := config.DB.QueryRow(`
		SELECT id, workout_plan_day_exercise_id, set_number, target_reps_min, target_reps_max, target_weight_value, target_weight_unit, rest_seconds, created_at
		FROM workout_plan_day_exercise_sets
		WHERE id = ?
		LIMIT 1
	`, id)

	var item models.WorkoutPlanDayExerciseSet
	var repsMin sql.NullInt64
	var repsMax sql.NullInt64
	var weightValue sql.NullFloat64
	var weightUnit sql.NullString
	var restSeconds sql.NullInt64

	if err := row.Scan(&item.ID, &item.WorkoutPlanDayExerciseID, &item.SetNumber, &repsMin, &repsMax, &weightValue, &weightUnit, &restSeconds, &item.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.WorkoutPlanDayExerciseSet{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return models.WorkoutPlanDayExerciseSet{}, err
	}

	if repsMin.Valid {
		value := uint16(repsMin.Int64)
		item.TargetRepsMin = &value
	}
	if repsMax.Valid {
		value := uint16(repsMax.Int64)
		item.TargetRepsMax = &value
	}
	if weightValue.Valid {
		value := weightValue.Float64
		item.TargetWeightValue = &value
	}
	if weightUnit.Valid {
		item.TargetWeightUnit = strings.TrimSpace(weightUnit.String)
	}
	if restSeconds.Valid && restSeconds.Int64 > 0 {
		value := uint(restSeconds.Int64)
		item.RestSeconds = &value
	}

	return item, nil
}

func getWorkoutPlanDayExerciseDetailByID(id int64, exercise ExerciseCatalogItem) (WorkoutPlanDayExerciseDetail, error) {
	row := config.DB.QueryRow(`
		SELECT id, workout_plan_day_id, exercise_id, order_index, COALESCE(notes, ''), default_rest_seconds, created_at
		FROM workout_plan_day_exercises
		WHERE id = ?
		LIMIT 1
	`, id)

	var item WorkoutPlanDayExerciseDetail
	var notes string
	var defaultRestSeconds sql.NullInt64
	var exerciseID int64
	if err := row.Scan(&item.ID, &item.WorkoutPlanDayID, &exerciseID, &item.OrderIndex, &notes, &defaultRestSeconds, &item.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanDayExerciseDetail{}, ErrWorkoutPlanDayExerciseNotFound
		}
		return WorkoutPlanDayExerciseDetail{}, err
	}

	item.Notes = strings.TrimSpace(notes)
	if defaultRestSeconds.Valid && defaultRestSeconds.Int64 > 0 {
		value := uint(defaultRestSeconds.Int64)
		item.DefaultRestSeconds = &value
	}
	item.Exercise = exercise

	sets, err := listWorkoutPlanDayExerciseSets(item.ID)
	if err != nil {
		return WorkoutPlanDayExerciseDetail{}, err
	}
	item.TargetSets = sets
	item.TargetSetSummary = summarizeWorkoutPlanDayExerciseSets(sets)

	return item, nil
}

func summarizeWorkoutPlanDayExerciseSets(sets []models.WorkoutPlanDayExerciseSet) WorkoutPlanDayExerciseSetSummary {
	summary := WorkoutPlanDayExerciseSetSummary{
		SetCount: len(sets),
	}
	if len(sets) == 0 {
		return summary
	}

	var (
		minReps     *uint16
		maxReps     *uint16
		weightValue *float64
		weightUnit  string
		restSeconds *uint
	)

	weightMatches := true
	restMatches := true
	unitMatches := true

	for i, set := range sets {
		if set.TargetRepsMin != nil {
			if minReps == nil || *set.TargetRepsMin < *minReps {
				value := *set.TargetRepsMin
				minReps = &value
			}
		}
		if set.TargetRepsMax != nil {
			if maxReps == nil || *set.TargetRepsMax > *maxReps {
				value := *set.TargetRepsMax
				maxReps = &value
			}
		}

		if set.TargetWeightValue != nil {
			if weightValue == nil {
				value := *set.TargetWeightValue
				weightValue = &value
			} else if math.Abs(*weightValue-*set.TargetWeightValue) > 0.00001 {
				weightMatches = false
			}
		} else if i == 0 {
			weightMatches = false
		}

		if i == 0 {
			weightUnit = strings.TrimSpace(set.TargetWeightUnit)
		} else if strings.TrimSpace(set.TargetWeightUnit) != weightUnit {
			unitMatches = false
		}

		if set.RestSeconds != nil {
			if restSeconds == nil {
				value := *set.RestSeconds
				restSeconds = &value
			} else if *restSeconds != *set.RestSeconds {
				restMatches = false
			}
		} else if i == 0 {
			restMatches = false
		}
	}

	summary.TargetRepsMin = minReps
	summary.TargetRepsMax = maxReps
	if weightMatches && unitMatches {
		summary.TargetWeightValue = weightValue
		summary.TargetWeightUnit = weightUnit
	}
	if restMatches {
		summary.RestSeconds = restSeconds
	}

	return summary
}

func workoutPlanDayExerciseOrderExists(dayID int64, orderIndex int) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_day_exercises
		WHERE workout_plan_day_id = ? AND order_index = ?
		LIMIT 1
	`, dayID, orderIndex).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func workoutPlanDayExerciseOrderExistsExcept(dayID int64, orderIndex int, workoutPlanDayExerciseID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_day_exercises
		WHERE workout_plan_day_id = ? AND order_index = ? AND id <> ?
		LIMIT 1
	`, dayID, orderIndex, workoutPlanDayExerciseID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func workoutPlanDayExerciseSetNumberExists(workoutPlanDayExerciseID int64, setNumber uint8) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_day_exercise_sets
		WHERE workout_plan_day_exercise_id = ? AND set_number = ?
		LIMIT 1
	`, workoutPlanDayExerciseID, setNumber).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func workoutPlanDayExerciseSetNumberExistsExcept(workoutPlanDayExerciseID int64, setNumber uint8, setID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_plan_day_exercise_sets
		WHERE workout_plan_day_exercise_id = ? AND set_number = ? AND id <> ?
		LIMIT 1
	`, workoutPlanDayExerciseID, setNumber, setID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

func nullUint(value *uint) any {
	if value == nil || *value == 0 {
		return nil
	}
	return *value
}

func nullUint16(value *uint16) any {
	if value == nil || *value == 0 {
		return nil
	}
	return *value
}

func nullFloat64(value *float64) any {
	if value == nil {
		return nil
	}
	return *value
}

func nullStringPtr(value *string) any {
	if value == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*value)
	if trimmed == "" {
		return nil
	}
	return trimmed
}
