package services

import (
	"database/sql"
	"errors"
	"fmt"
	"math"
	"strings"
	"time"

	"my-go-server/config"
)

var ErrWorkoutSessionInProgress = errors.New("workout session already in progress")
var ErrWorkoutSessionNotFound = errors.New("workout session not found")
var ErrWorkoutSessionNotInProgress = errors.New("workout session is not in progress")
var ErrWorkoutSessionCannotDeleteWithHistory = errors.New("workout session cannot be deleted")
var ErrWorkoutSessionExerciseAlreadyExists = errors.New("workout session exercise already exists")
var ErrWorkoutSessionExerciseNotFound = errors.New("workout session exercise not found")
var ErrWorkoutSessionExerciseSetAlreadyExists = errors.New("workout session exercise set already exists")
var ErrWorkoutSessionExerciseSetNotFound = errors.New("workout session exercise set not found")

type StartWorkoutSessionInput struct {
	UserID               int64
	UserPlanEnrollmentID int64
	WorkoutPlanDayID     int64
}

type WorkoutSessionSetDetail struct {
	ID                       int64      `json:"id"`
	WorkoutSessionExerciseID int64      `json:"workout_session_exercise_id"`
	SourcePlanSetID          *int64     `json:"source_plan_set_id,omitempty"`
	SetNumber                uint8      `json:"set_number"`
	TargetRepsMin            *uint16    `json:"target_reps_min,omitempty"`
	TargetRepsMax            *uint16    `json:"target_reps_max,omitempty"`
	ActualReps               *uint16    `json:"actual_reps,omitempty"`
	TargetWeightValue        *float64   `json:"target_weight_value,omitempty"`
	TargetWeightUnit         string     `json:"target_weight_unit,omitempty"`
	ActualWeightValue        *float64   `json:"actual_weight_value,omitempty"`
	ActualWeightUnit         string     `json:"actual_weight_unit,omitempty"`
	RestSecondsPlanned       *uint      `json:"rest_seconds_planned,omitempty"`
	RestSecondsActual        *uint      `json:"rest_seconds_actual,omitempty"`
	IsCompleted              bool       `json:"is_completed"`
	CompletedAt              *time.Time `json:"completed_at,omitempty"`
	CreatedAt                time.Time  `json:"created_at"`
}

type WorkoutSessionExerciseDetail struct {
	ID                      int64                     `json:"id"`
	WorkoutSessionID        int64                     `json:"workout_session_id"`
	ExerciseID              int64                     `json:"exercise_id"`
	SourcePlanDayExerciseID *int64                    `json:"source_plan_day_exercise_id,omitempty"`
	OrderIndex              int                       `json:"order_index"`
	ExerciseNameSnapshot    string                    `json:"exercise_name_snapshot"`
	Notes                   string                    `json:"notes,omitempty"`
	CreatedAt               time.Time                 `json:"created_at"`
	Exercise                ExerciseCatalogItem       `json:"exercise"`
	Sets                    []WorkoutSessionSetDetail `json:"sets"`
}

type WorkoutSessionDetail struct {
	ID                   int64                          `json:"id"`
	UserID               int64                          `json:"user_id"`
	UserPlanEnrollmentID *int64                         `json:"user_plan_enrollment_id,omitempty"`
	WorkoutPlanDayID     *int64                         `json:"workout_plan_day_id,omitempty"`
	ScheduledWeekdayID   *int64                         `json:"scheduled_weekday_id,omitempty"`
	Status               string                         `json:"status"`
	StartedAt            time.Time                      `json:"started_at"`
	CompletedAt          *time.Time                     `json:"completed_at,omitempty"`
	DurationSeconds      *uint                          `json:"duration_seconds,omitempty"`
	TotalVolume          *float64                       `json:"total_volume,omitempty"`
	Notes                string                         `json:"notes,omitempty"`
	CreatedAt            time.Time                      `json:"created_at"`
	UpdatedAt            time.Time                      `json:"updated_at"`
	Exercises            []WorkoutSessionExerciseDetail `json:"exercises"`
}

type StartWorkoutSessionResult struct {
	Session WorkoutSessionDetail `json:"session"`
}

type CurrentWorkoutSessionResult struct {
	Session *WorkoutSessionDetail `json:"session"`
}

type WorkoutSessionResult struct {
	Session *WorkoutSessionDetail `json:"session"`
}

type WorkoutSessionExercisesResult struct {
	Items []WorkoutSessionExerciseDetail `json:"items"`
}

type NextWorkoutSessionExerciseResult struct {
	Exercise *WorkoutSessionExerciseDetail `json:"next_exercise"`
}

type NextWorkoutSessionSetResult struct {
	Set      *WorkoutSessionSetDetail      `json:"next_set"`
	Exercise *WorkoutSessionExerciseDetail `json:"exercise,omitempty"`
}

type WorkoutSessionProgressResult struct {
	CompletedSets      int     `json:"completed_sets"`
	TotalSets          int     `json:"total_sets"`
	CompletedExercises int     `json:"completed_exercises"`
	TotalExercises     int     `json:"total_exercises"`
	PercentComplete    float64 `json:"percent_complete"`
}

type WorkoutSessionSummaryResult struct {
	DurationSeconds uint    `json:"duration_seconds"`
	TotalSets       int     `json:"total_sets"`
	TotalExercises  int     `json:"total_exercises"`
	TotalVolume     float64 `json:"total_volume"`
}

type WorkoutSessionExerciseResult struct {
	Exercise WorkoutSessionExerciseDetail `json:"workout_session_exercise"`
}

type AddWorkoutSessionExerciseInput struct {
	UserID     int64
	WorkoutID  int64
	ExerciseID int64
	OrderIndex int
	Notes      *string
}

type AddWorkoutSessionExerciseResult struct {
	Exercise WorkoutSessionExerciseDetail `json:"exercise"`
}

type UpdateWorkoutSessionExerciseInput struct {
	UserID            int64
	WorkoutID         int64
	WorkoutExerciseID int64
	ExerciseID        int64
	OrderIndex        int
	Notes             *string
}

type UpdateWorkoutSessionExerciseResult struct {
	Exercise WorkoutSessionExerciseDetail `json:"workout_session_exercise"`
}

type DeleteWorkoutSessionExerciseResult struct {
	Exercise WorkoutSessionExerciseDetail `json:"workout_session_exercise"`
}

type ReorderWorkoutSessionExerciseItem struct {
	ID         int64
	OrderIndex int
}

type ReorderWorkoutSessionExercisesResult struct {
	Items []WorkoutSessionExerciseDetail `json:"items"`
}

type AddWorkoutSessionExerciseSetInput struct {
	UserID             int64
	WorkoutID          int64
	WorkoutExerciseID  int64
	SetNumber          int
	TargetRepsMin      *int
	TargetRepsMax      *int
	ActualReps         *int
	TargetWeightValue  *float64
	TargetWeightUnit   *string
	ActualWeightValue  *float64
	ActualWeightUnit   *string
	RestSecondsPlanned *int
}

type AddWorkoutSessionExerciseSetResult struct {
	Set WorkoutSessionSetDetail `json:"workout_session_exercise_set"`
}

type WorkoutSessionExerciseSetResult struct {
	Set WorkoutSessionSetDetail `json:"workout_session_exercise_set"`
}

type UpdateWorkoutSessionExerciseSetInput struct {
	UserID             int64
	WorkoutID          int64
	WorkoutExerciseID  int64
	WorkoutSetID       int64
	SetNumber          *int
	TargetRepsMin      *int
	TargetRepsMax      *int
	ActualReps         *int
	TargetWeightValue  *float64
	TargetWeightUnit   *string
	ActualWeightValue  *float64
	ActualWeightUnit   *string
	RestSecondsPlanned *int
	RestSecondsActual  *int
	IsCompleted        *bool
	CompletedAt        *time.Time
	ClearCompletedAt   *bool
}

type UpdateWorkoutSessionInput struct {
	UserID      int64
	WorkoutID   int64
	Status      *string
	StartedAt   *time.Time
	CompletedAt *time.Time
	Notes       *string
}

type AbandonWorkoutSessionResult struct {
	Session *WorkoutSessionDetail `json:"session"`
}

type DeleteWorkoutSessionResult struct {
	Session *WorkoutSessionDetail `json:"session"`
}

type completeWorkoutSessionSetRow struct {
	ExerciseID        int64
	SessionSetID      int64
	SetNumber         uint8
	ActualReps        *uint16
	ActualWeightValue *float64
	ActualWeightUnit  string
	CompletedAt       *time.Time
}

type userExerciseStatSnapshot struct {
	PersonalBestWeightValue *float64
	PersonalBestWeightUnit  string
	PersonalBestReps        *uint16
}

func StartWorkoutSession(input StartWorkoutSessionInput) (StartWorkoutSessionResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return StartWorkoutSessionResult{}, ErrUserNotFound
		}
		return StartWorkoutSessionResult{}, err
	}
	if !user.IsActive {
		return StartWorkoutSessionResult{}, ErrUserInactive
	}

	if input.UserPlanEnrollmentID <= 0 {
		return StartWorkoutSessionResult{}, ErrMyPlanEnrollmentNotFound
	}
	if input.WorkoutPlanDayID <= 0 {
		return StartWorkoutSessionResult{}, ErrWorkoutPlanDayNotFound
	}

	enrollment, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.UserPlanEnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return StartWorkoutSessionResult{}, ErrMyPlanEnrollmentNotFound
		}
		return StartWorkoutSessionResult{}, err
	}
	if !strings.EqualFold(enrollment.Status, "active") {
		return StartWorkoutSessionResult{}, ErrMyPlanEnrollmentNotFound
	}
	if !enrollment.Plan.IsActive {
		return StartWorkoutSessionResult{}, ErrMyPlanEnrollmentNotFound
	}

	planDay, err := GetWorkoutPlanDay(enrollment.Plan.ID, input.WorkoutPlanDayID)
	if err != nil {
		if errors.Is(err, ErrWorkoutPlanDayNotFound) {
			return StartWorkoutSessionResult{}, ErrWorkoutPlanDayNotFound
		}
		return StartWorkoutSessionResult{}, err
	}

	activeSessionExists, err := hasInProgressWorkoutSession(input.UserID)
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}
	if activeSessionExists {
		return StartWorkoutSessionResult{}, ErrWorkoutSessionInProgress
	}

	planExercises, err := ListWorkoutPlanDayExercises(enrollment.Plan.ID, planDay.ID)
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}

	exerciseIDs := make([]int64, 0, len(planExercises))
	for _, item := range planExercises {
		exerciseIDs = append(exerciseIDs, item.Exercise.ID)
	}
	statsByExerciseID, err := getUserExerciseStatsByExerciseIDs(input.UserID, exerciseIDs)
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}

	now := time.Now().UTC()
	tx, err := config.BeginTx()
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}
	defer tx.Rollback()

	scheduledWeekdayID, _ := getScheduledWeekdayIDForEnrollmentDay(enrollment.ID, planDay.ID)

	sessionResult, err := tx.Exec(`
		INSERT INTO workout_sessions (
			user_id,
			user_plan_enrollment_id,
			workout_plan_day_id,
			scheduled_weekday_id,
			status,
			started_at
		)
		VALUES (?, ?, ?, ?, ?, ?)
	`, input.UserID, enrollment.ID, planDay.ID, scheduledWeekdayID, "in_progress", now)
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}

	sessionID, err := sessionResult.LastInsertId()
	if err != nil {
		return StartWorkoutSessionResult{}, err
	}

	sessionExercises := make([]WorkoutSessionExerciseDetail, 0, len(planExercises))
	for _, planExercise := range planExercises {
		exerciseNow := now
		sessionExerciseResult, err := tx.Exec(`
			INSERT INTO workout_session_exercises (
				workout_session_id,
				exercise_id,
				source_plan_day_exercise_id,
				order_index,
				exercise_name_snapshot,
				notes
			)
			VALUES (?, ?, ?, ?, ?, ?)
		`, sessionID, planExercise.Exercise.ID, planExercise.ID, planExercise.OrderIndex, planExercise.Exercise.Name, nullString(planExercise.Notes))
		if err != nil {
			return StartWorkoutSessionResult{}, err
		}

		sessionExerciseID, err := sessionExerciseResult.LastInsertId()
		if err != nil {
			return StartWorkoutSessionResult{}, err
		}

		storedExercise := WorkoutSessionExerciseDetail{
			ID:                      sessionExerciseID,
			WorkoutSessionID:        sessionID,
			ExerciseID:              planExercise.Exercise.ID,
			SourcePlanDayExerciseID: planInt64Ptr(planExercise.ID),
			OrderIndex:              planExercise.OrderIndex,
			ExerciseNameSnapshot:    planExercise.Exercise.Name,
			Notes:                   strings.TrimSpace(planExercise.Notes),
			CreatedAt:               exerciseNow,
			Exercise:                planExercise.Exercise,
			Sets:                    make([]WorkoutSessionSetDetail, 0),
		}

		stats := statsByExerciseID[planExercise.Exercise.ID]
		for _, planSet := range planExercise.TargetSets {
			var actualWeightValue *float64
			var actualWeightUnit string
			if stats.LastWeightValue != nil {
				actualWeightValue = stats.LastWeightValue
				actualWeightUnit = strings.TrimSpace(stats.LastWeightUnit)
			}

			setResult, err := tx.Exec(`
				INSERT INTO workout_session_sets (
					workout_session_exercise_id,
					source_plan_set_id,
					set_number,
					target_reps_min,
					target_reps_max,
					target_weight_value,
					target_weight_unit,
					actual_weight_value,
					actual_weight_unit,
					rest_seconds_planned,
					is_completed
				)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
			`, sessionExerciseID, planSet.ID, planSet.SetNumber, nullUint16Session(planSet.TargetRepsMin), nullUint16Session(planSet.TargetRepsMax), nullFloat64Session(planSet.TargetWeightValue), nullString(planSet.TargetWeightUnit), nullFloat64Session(actualWeightValue), nullString(actualWeightUnit), nullUint(planSet.RestSeconds))
			if err != nil {
				return StartWorkoutSessionResult{}, err
			}

			sessionSetID, err := setResult.LastInsertId()
			if err != nil {
				return StartWorkoutSessionResult{}, err
			}

			storedSet := WorkoutSessionSetDetail{
				ID:                       sessionSetID,
				WorkoutSessionExerciseID: sessionExerciseID,
				SourcePlanSetID:          planInt64Ptr(planSet.ID),
				SetNumber:                planSet.SetNumber,
				TargetRepsMin:            planSet.TargetRepsMin,
				TargetRepsMax:            planSet.TargetRepsMax,
				TargetWeightValue:        planSet.TargetWeightValue,
				TargetWeightUnit:         planSet.TargetWeightUnit,
				ActualWeightValue:        actualWeightValue,
				ActualWeightUnit:         actualWeightUnit,
				RestSecondsPlanned:       planSet.RestSeconds,
				IsCompleted:              false,
				CreatedAt:                now,
			}
			storedExercise.Sets = append(storedExercise.Sets, storedSet)
		}

		sessionExercises = append(sessionExercises, storedExercise)
	}

	if err := tx.Commit(); err != nil {
		return StartWorkoutSessionResult{}, err
	}

	session := WorkoutSessionDetail{
		ID:                   sessionID,
		UserID:               input.UserID,
		UserPlanEnrollmentID: planInt64Ptr(enrollment.ID),
		WorkoutPlanDayID:     planInt64Ptr(planDay.ID),
		ScheduledWeekdayID:   scheduledWeekdayID,
		Status:               "in_progress",
		StartedAt:            now,
		CreatedAt:            now,
		UpdatedAt:            now,
		Exercises:            sessionExercises,
	}

	return StartWorkoutSessionResult{Session: session}, nil
}

func GetCurrentWorkoutSession(userID int64) (CurrentWorkoutSessionResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return CurrentWorkoutSessionResult{}, ErrUserNotFound
		}
		return CurrentWorkoutSessionResult{}, err
	}
	if !user.IsActive {
		return CurrentWorkoutSessionResult{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT
			id,
			user_id,
			user_plan_enrollment_id,
			workout_plan_day_id,
			scheduled_weekday_id,
			status,
			started_at,
			completed_at,
			duration_seconds,
			total_volume,
			notes,
			created_at,
			updated_at
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'in_progress'
		ORDER BY started_at DESC, id DESC
		LIMIT 1
	`, userID)

	session, err := scanWorkoutSessionDetail(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return CurrentWorkoutSessionResult{Session: nil}, nil
		}
		return CurrentWorkoutSessionResult{}, err
	}

	if err := hydrateWorkoutSessionDetail(&session); err != nil {
		return CurrentWorkoutSessionResult{}, err
	}

	return CurrentWorkoutSessionResult{Session: &session}, nil
}

func GetWorkoutSession(userID, workoutSessionID int64) (WorkoutSessionResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}

	return WorkoutSessionResult{Session: &session}, nil
}

func GetWorkoutSessionExercises(userID, workoutSessionID int64) (WorkoutSessionExercisesResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionExercisesResult{}, err
	}

	return WorkoutSessionExercisesResult{Items: session.Exercises}, nil
}

func GetNextWorkoutSessionExercise(userID, workoutSessionID int64) (NextWorkoutSessionExerciseResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return NextWorkoutSessionExerciseResult{}, err
	}

	for _, exercise := range session.Exercises {
		incompleteSets := make([]WorkoutSessionSetDetail, 0)
		for _, set := range exercise.Sets {
			if !set.IsCompleted {
				incompleteSets = append(incompleteSets, set)
			}
		}
		if len(incompleteSets) == 0 {
			continue
		}

		nextExercise := exercise
		nextExercise.Sets = incompleteSets
		return NextWorkoutSessionExerciseResult{Exercise: &nextExercise}, nil
	}

	return NextWorkoutSessionExerciseResult{Exercise: nil}, nil
}

func GetNextWorkoutSessionSet(userID, workoutSessionID int64) (NextWorkoutSessionSetResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return NextWorkoutSessionSetResult{}, err
	}

	for i := range session.Exercises {
		exercise := &session.Exercises[i]
		for j := range exercise.Sets {
			set := &exercise.Sets[j]
			if set.IsCompleted {
				continue
			}
			return NextWorkoutSessionSetResult{
				Set:      set,
				Exercise: exercise,
			}, nil
		}
	}

	return NextWorkoutSessionSetResult{Set: nil}, nil
}

func GetWorkoutSessionProgress(userID, workoutSessionID int64) (WorkoutSessionProgressResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionProgressResult{}, err
	}

	progress := WorkoutSessionProgressResult{
		TotalExercises: len(session.Exercises),
	}

	for _, exercise := range session.Exercises {
		allSetsCompleted := len(exercise.Sets) > 0
		for _, set := range exercise.Sets {
			progress.TotalSets++
			if set.IsCompleted {
				progress.CompletedSets++
			} else {
				allSetsCompleted = false
			}
		}
		if allSetsCompleted {
			progress.CompletedExercises++
		}
	}

	if progress.TotalExercises > 0 && progress.TotalSets == 0 {
		progress.PercentComplete = 0
		return progress, nil
	}
	if progress.TotalSets > 0 {
		percent := float64(progress.CompletedSets) / float64(progress.TotalSets) * 100
		progress.PercentComplete = math.Round(percent*100) / 100
	}

	return progress, nil
}

func GetWorkoutSessionSummary(userID, workoutSessionID int64) (WorkoutSessionSummaryResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionSummaryResult{}, err
	}

	summary := WorkoutSessionSummaryResult{
		TotalExercises: len(session.Exercises),
	}

	for _, exercise := range session.Exercises {
		for _, set := range exercise.Sets {
			summary.TotalSets++
			if !set.IsCompleted {
				continue
			}
			if set.ActualReps == nil || set.ActualWeightValue == nil {
				continue
			}
			summary.TotalVolume += *set.ActualWeightValue * float64(*set.ActualReps)
		}
	}

	endAt := session.CompletedAt
	if endAt == nil {
		now := time.Now().UTC()
		endAt = &now
	}
	if !endAt.Before(session.StartedAt) {
		duration := uint(math.Round(endAt.Sub(session.StartedAt).Seconds()))
		summary.DurationSeconds = duration
	}

	if summary.TotalVolume > 0 {
		summary.TotalVolume = math.Round(summary.TotalVolume*100) / 100
	}

	return summary, nil
}

func GetWorkoutSessionExercise(userID, workoutSessionID, workoutExerciseID int64) (WorkoutSessionExerciseResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionExerciseResult{}, err
	}

	for _, exercise := range session.Exercises {
		if exercise.ID == workoutExerciseID {
			return WorkoutSessionExerciseResult{Exercise: exercise}, nil
		}
	}

	return WorkoutSessionExerciseResult{}, ErrWorkoutSessionNotFound
}

func GetWorkoutSessionExerciseSet(userID, workoutSessionID, workoutExerciseID, workoutSetID int64) (WorkoutSessionExerciseSetResult, error) {
	set, err := getWorkoutSessionExerciseSetDetail(userID, workoutSessionID, workoutExerciseID, workoutSetID)
	if err != nil {
		return WorkoutSessionExerciseSetResult{}, err
	}

	return WorkoutSessionExerciseSetResult{Set: set}, nil
}

func getWorkoutSessionExerciseSetDetail(userID, workoutSessionID, workoutExerciseID, workoutSetID int64) (WorkoutSessionSetDetail, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionSetDetail{}, err
	}

	for _, exercise := range session.Exercises {
		if exercise.ID != workoutExerciseID {
			continue
		}
		for _, set := range exercise.Sets {
			if set.ID == workoutSetID {
				return set, nil
			}
		}
		return WorkoutSessionSetDetail{}, ErrWorkoutSessionExerciseSetNotFound
	}

	return WorkoutSessionSetDetail{}, ErrWorkoutSessionExerciseNotFound
}

func UpdateWorkoutSessionExerciseSet(input UpdateWorkoutSessionExerciseSetInput) (WorkoutSessionExerciseSetResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutSessionExerciseSetResult{}, ErrUserNotFound
		}
		return WorkoutSessionExerciseSetResult{}, err
	}
	if !user.IsActive {
		return WorkoutSessionExerciseSetResult{}, ErrUserInactive
	}

	if input.WorkoutID <= 0 {
		return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionNotFound
	}
	if input.WorkoutExerciseID <= 0 {
		return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseNotFound
	}
	if input.WorkoutSetID <= 0 {
		return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetNotFound
	}
	session, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return WorkoutSessionExerciseSetResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionNotInProgress
	}

	existing, err := getWorkoutSessionExerciseSetDetail(input.UserID, input.WorkoutID, input.WorkoutExerciseID, input.WorkoutSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionExerciseSetNotFound) || errors.Is(err, ErrWorkoutSessionNotFound) {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetNotFound
		}
		return WorkoutSessionExerciseSetResult{}, err
	}

	newSetNumber := int(existing.SetNumber)
	if input.SetNumber != nil {
		if *input.SetNumber <= 0 {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetNotFound
		}
		newSetNumber = *input.SetNumber
	}
	if newSetNumber != int(existing.SetNumber) {
		var exists int
		if err := config.DB.QueryRow(`
			SELECT COUNT(*)
			FROM workout_session_sets
			WHERE workout_session_exercise_id = ?
			  AND set_number = ?
			  AND id <> ?
		`, input.WorkoutExerciseID, newSetNumber, input.WorkoutSetID).Scan(&exists); err != nil {
			return WorkoutSessionExerciseSetResult{}, err
		}
		if exists > 0 {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetAlreadyExists
		}
	}

	if _, err := config.DB.Exec(`
		UPDATE workout_session_sets
		SET set_number = ?,
			target_reps_min = ?,
			target_reps_max = ?,
			actual_reps = ?,
			target_weight_value = ?,
			target_weight_unit = ?,
			actual_weight_value = ?,
			actual_weight_unit = ?,
			rest_seconds_planned = ?,
			rest_seconds_actual = ?,
			is_completed = COALESCE(?, is_completed),
			completed_at = CASE WHEN ? = 1 THEN NULL ELSE COALESCE(?, completed_at) END
		WHERE id = ? AND workout_session_exercise_id = ?
	`, newSetNumber, nullIntPtr(input.TargetRepsMin), nullIntPtr(input.TargetRepsMax), nullIntPtr(input.ActualReps), nullFloat64Ptr(input.TargetWeightValue), nullStringPtr(input.TargetWeightUnit), nullFloat64Ptr(input.ActualWeightValue), nullStringPtr(input.ActualWeightUnit), nullIntPtr(input.RestSecondsPlanned), nullIntPtr(input.RestSecondsActual), input.IsCompleted, boolPtrValue(input.ClearCompletedAt), input.CompletedAt, input.WorkoutSetID, input.WorkoutExerciseID); err != nil {
		if strings.Contains(err.Error(), "uq_workout_session_sets_exercise_set") {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetAlreadyExists
		}
		return WorkoutSessionExerciseSetResult{}, err
	}

	updated, err := getWorkoutSessionExerciseSetDetail(input.UserID, input.WorkoutID, input.WorkoutExerciseID, input.WorkoutSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionExerciseSetNotFound) || errors.Is(err, ErrWorkoutSessionNotFound) {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetNotFound
		}
		return WorkoutSessionExerciseSetResult{}, err
	}

	// Live-update user_exercise_stats with the heaviest weight seen so far for this exercise.
	if input.ActualWeightValue != nil && *input.ActualWeightValue > 0 {
		var exerciseCatalogID int64
		for _, ex := range session.Exercises {
			if ex.ID == input.WorkoutExerciseID {
				exerciseCatalogID = ex.ExerciseID
				break
			}
		}
		if exerciseCatalogID > 0 {
			var currentMax sql.NullFloat64
			_ = config.DB.QueryRow(`
				SELECT last_weight_value FROM user_exercise_stats
				WHERE user_id = ? AND exercise_id = ?
			`, input.UserID, exerciseCatalogID).Scan(&currentMax)

			newWeight := *input.ActualWeightValue
			newUnit := ""
			if input.ActualWeightUnit != nil {
				newUnit = strings.TrimSpace(*input.ActualWeightUnit)
			}

			if !currentMax.Valid || newWeight > currentMax.Float64 {
				_, _ = config.DB.Exec(`
					INSERT INTO user_exercise_stats (user_id, exercise_id, last_weight_value, last_weight_unit)
					VALUES (?, ?, ?, ?)
					ON DUPLICATE KEY UPDATE
						last_weight_value = VALUES(last_weight_value),
						last_weight_unit  = VALUES(last_weight_unit),
						updated_at        = UTC_TIMESTAMP()
				`, input.UserID, exerciseCatalogID, newWeight, newUnit)
			}
		}
	}

	return WorkoutSessionExerciseSetResult{Set: updated}, nil
}

func DeleteWorkoutSessionExerciseSet(userID, workoutID, workoutExerciseID, workoutSetID int64) (WorkoutSessionExerciseSetResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutSessionExerciseSetResult{}, ErrUserNotFound
		}
		return WorkoutSessionExerciseSetResult{}, err
	}
	if !user.IsActive {
		return WorkoutSessionExerciseSetResult{}, ErrUserInactive
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutID)
	if err != nil {
		return WorkoutSessionExerciseSetResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionNotInProgress
	}

	existing, err := getWorkoutSessionExerciseSetDetail(userID, workoutID, workoutExerciseID, workoutSetID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionExerciseSetNotFound) || errors.Is(err, ErrWorkoutSessionExerciseNotFound) {
			return WorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetNotFound
		}
		return WorkoutSessionExerciseSetResult{}, err
	}

	if _, err := config.DB.Exec(`
		DELETE FROM workout_session_sets
		WHERE id = ? AND workout_session_exercise_id = ?
	`, workoutSetID, workoutExerciseID); err != nil {
		return WorkoutSessionExerciseSetResult{}, err
	}

	return WorkoutSessionExerciseSetResult{Set: existing}, nil
}

func AddWorkoutSessionExercise(input AddWorkoutSessionExerciseInput) (AddWorkoutSessionExerciseResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AddWorkoutSessionExerciseResult{}, ErrUserNotFound
		}
		return AddWorkoutSessionExerciseResult{}, err
	}
	if !user.IsActive {
		return AddWorkoutSessionExerciseResult{}, ErrUserInactive
	}

	if input.WorkoutID <= 0 {
		return AddWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotFound
	}
	if input.ExerciseID <= 0 {
		return AddWorkoutSessionExerciseResult{}, ErrExerciseNotFound
	}
	if input.OrderIndex <= 0 {
		return AddWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotFound
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return AddWorkoutSessionExerciseResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return AddWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotInProgress
	}

	exercise, err := getExerciseCatalogItemByID(input.ExerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AddWorkoutSessionExerciseResult{}, ErrExerciseNotFound
		}
		return AddWorkoutSessionExerciseResult{}, err
	}

	if _, err := config.DB.Exec(`
		INSERT INTO workout_session_exercises (
			workout_session_id,
			exercise_id,
			source_plan_day_exercise_id,
			order_index,
			exercise_name_snapshot,
			notes
		)
		VALUES (?, ?, NULL, ?, ?, ?)
	`, input.WorkoutID, input.ExerciseID, input.OrderIndex, exercise.Name, nullStringPtr(input.Notes)); err != nil {
		if strings.Contains(err.Error(), "uq_workout_session_exercises_session_order") {
			return AddWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseAlreadyExists
		}
		return AddWorkoutSessionExerciseResult{}, err
	}

	updated, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return AddWorkoutSessionExerciseResult{}, err
	}

	for _, item := range updated.Exercises {
		if item.ExerciseID == input.ExerciseID && item.OrderIndex == input.OrderIndex {
			return AddWorkoutSessionExerciseResult{Exercise: item}, nil
		}
	}

	return AddWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotFound
}

func UpdateWorkoutSessionExercise(input UpdateWorkoutSessionExerciseInput) (UpdateWorkoutSessionExerciseResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return UpdateWorkoutSessionExerciseResult{}, ErrUserNotFound
		}
		return UpdateWorkoutSessionExerciseResult{}, err
	}
	if !user.IsActive {
		return UpdateWorkoutSessionExerciseResult{}, ErrUserInactive
	}

	if input.WorkoutID <= 0 {
		return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotFound
	}
	if input.WorkoutExerciseID <= 0 {
		return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseNotFound
	}
	if input.ExerciseID <= 0 {
		return UpdateWorkoutSessionExerciseResult{}, ErrExerciseNotFound
	}
	if input.OrderIndex <= 0 {
		return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseNotFound
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return UpdateWorkoutSessionExerciseResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotInProgress
	}

	exercise, err := getExerciseCatalogItemByID(input.ExerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return UpdateWorkoutSessionExerciseResult{}, ErrExerciseNotFound
		}
		return UpdateWorkoutSessionExerciseResult{}, err
	}

	current, err := GetWorkoutSessionExercise(input.UserID, input.WorkoutID, input.WorkoutExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionNotFound) {
			return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseNotFound
		}
		return UpdateWorkoutSessionExerciseResult{}, err
	}

	if input.OrderIndex != current.Exercise.OrderIndex {
		var exists int
		if err := config.DB.QueryRow(`
			SELECT COUNT(*)
			FROM workout_session_exercises
			WHERE workout_session_id = ?
			  AND order_index = ?
			  AND id <> ?
		`, input.WorkoutID, input.OrderIndex, input.WorkoutExerciseID).Scan(&exists); err != nil {
			return UpdateWorkoutSessionExerciseResult{}, err
		}
		if exists > 0 {
			return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseAlreadyExists
		}
	}

	if _, err := config.DB.Exec(`
		UPDATE workout_session_exercises
		SET exercise_id = ?, order_index = ?, exercise_name_snapshot = ?, notes = ?
		WHERE id = ? AND workout_session_id = ?
	`, input.ExerciseID, input.OrderIndex, exercise.Name, nullStringPtr(input.Notes), input.WorkoutExerciseID, input.WorkoutID); err != nil {
		if strings.Contains(err.Error(), "uq_workout_session_exercises_session_order") {
			return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseAlreadyExists
		}
		return UpdateWorkoutSessionExerciseResult{}, err
	}

	updated, err := GetWorkoutSessionExercise(input.UserID, input.WorkoutID, input.WorkoutExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionNotFound) {
			return UpdateWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseNotFound
		}
		return UpdateWorkoutSessionExerciseResult{}, err
	}

	return UpdateWorkoutSessionExerciseResult{Exercise: updated.Exercise}, nil
}

func DeleteWorkoutSessionExercise(userID, workoutID, workoutExerciseID int64) (DeleteWorkoutSessionExerciseResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return DeleteWorkoutSessionExerciseResult{}, ErrUserNotFound
		}
		return DeleteWorkoutSessionExerciseResult{}, err
	}
	if !user.IsActive {
		return DeleteWorkoutSessionExerciseResult{}, ErrUserInactive
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutID)
	if err != nil {
		return DeleteWorkoutSessionExerciseResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return DeleteWorkoutSessionExerciseResult{}, ErrWorkoutSessionNotInProgress
	}

	exercise, err := GetWorkoutSessionExercise(userID, workoutID, workoutExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionNotFound) {
			return DeleteWorkoutSessionExerciseResult{}, ErrWorkoutSessionExerciseNotFound
		}
		return DeleteWorkoutSessionExerciseResult{}, err
	}

	if _, err := config.DB.Exec(`
		DELETE FROM workout_session_exercises
		WHERE id = ? AND workout_session_id = ?
	`, workoutExerciseID, workoutID); err != nil {
		return DeleteWorkoutSessionExerciseResult{}, err
	}

	return DeleteWorkoutSessionExerciseResult{Exercise: exercise.Exercise}, nil
}

func ReorderWorkoutSessionExercises(userID, workoutID int64, items []ReorderWorkoutSessionExerciseItem) (ReorderWorkoutSessionExercisesResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ReorderWorkoutSessionExercisesResult{}, ErrUserNotFound
		}
		return ReorderWorkoutSessionExercisesResult{}, err
	}
	if !user.IsActive {
		return ReorderWorkoutSessionExercisesResult{}, ErrUserInactive
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutID)
	if err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionNotInProgress
	}

	currentItems, err := listWorkoutSessionExercises(workoutID)
	if err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}
	if len(items) != len(currentItems) {
		return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseNotFound
	}

	currentByID := make(map[int64]WorkoutSessionExerciseDetail, len(currentItems))
	for _, item := range currentItems {
		currentByID[item.ID] = item
	}

	seenIDs := make(map[int64]struct{}, len(items))
	seenOrderIndexes := make(map[int]struct{}, len(items))
	for _, item := range items {
		if item.ID <= 0 || item.OrderIndex <= 0 {
			return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseNotFound
		}
		if _, ok := seenIDs[item.ID]; ok {
			return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseAlreadyExists
		}
		seenIDs[item.ID] = struct{}{}
		if _, ok := seenOrderIndexes[item.OrderIndex]; ok {
			return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseAlreadyExists
		}
		seenOrderIndexes[item.OrderIndex] = struct{}{}
		if _, ok := currentByID[item.ID]; !ok {
			return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseNotFound
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}
	defer tx.Rollback()

	offset := len(items) + 1000
	if _, err := tx.Exec(`
		UPDATE workout_session_exercises
		SET order_index = order_index + ?
		WHERE workout_session_id = ?
	`, offset, workoutID); err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}

	for _, item := range items {
		if _, err := tx.Exec(`
			UPDATE workout_session_exercises
			SET order_index = ?
			WHERE id = ? AND workout_session_id = ?
		`, item.OrderIndex, item.ID, workoutID); err != nil {
			if strings.Contains(err.Error(), "uq_workout_session_exercises_session_order") {
				return ReorderWorkoutSessionExercisesResult{}, ErrWorkoutSessionExerciseAlreadyExists
			}
			return ReorderWorkoutSessionExercisesResult{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}

	updated, err := listWorkoutSessionExercises(workoutID)
	if err != nil {
		return ReorderWorkoutSessionExercisesResult{}, err
	}

	return ReorderWorkoutSessionExercisesResult{Items: updated}, nil
}

func AddWorkoutSessionExerciseSet(input AddWorkoutSessionExerciseSetInput) (AddWorkoutSessionExerciseSetResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AddWorkoutSessionExerciseSetResult{}, ErrUserNotFound
		}
		return AddWorkoutSessionExerciseSetResult{}, err
	}
	if !user.IsActive {
		return AddWorkoutSessionExerciseSetResult{}, ErrUserInactive
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return AddWorkoutSessionExerciseSetResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionNotInProgress
	}

	exercise, err := GetWorkoutSessionExercise(input.UserID, input.WorkoutID, input.WorkoutExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionNotFound) {
			return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseNotFound
		}
		return AddWorkoutSessionExerciseSetResult{}, err
	}

	if input.SetNumber <= 0 {
		return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseNotFound
	}

	for _, existing := range exercise.Exercise.Sets {
		if int(existing.SetNumber) == input.SetNumber {
			return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetAlreadyExists
		}
	}

	if _, err := config.DB.Exec(`
		INSERT INTO workout_session_sets (
			workout_session_exercise_id,
			source_plan_set_id,
			set_number,
			target_reps_min,
			target_reps_max,
			actual_reps,
			target_weight_value,
			target_weight_unit,
			actual_weight_value,
			actual_weight_unit,
			rest_seconds_planned,
			rest_seconds_actual,
			is_completed,
			completed_at
		)
		VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, NULL)
	`, input.WorkoutExerciseID, input.SetNumber, nullIntPtr(input.TargetRepsMin), nullIntPtr(input.TargetRepsMax), nullIntPtr(input.ActualReps), nullFloat64Ptr(input.TargetWeightValue), nullStringPtr(input.TargetWeightUnit), nullFloat64Ptr(input.ActualWeightValue), nullStringPtr(input.ActualWeightUnit), nullIntPtr(input.RestSecondsPlanned)); err != nil {
		if strings.Contains(err.Error(), "uq_workout_session_sets_exercise_set") {
			return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetAlreadyExists
		}
		return AddWorkoutSessionExerciseSetResult{}, err
	}

	updated, err := GetWorkoutSessionExercise(input.UserID, input.WorkoutID, input.WorkoutExerciseID)
	if err != nil {
		if errors.Is(err, ErrWorkoutSessionNotFound) {
			return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseNotFound
		}
		return AddWorkoutSessionExerciseSetResult{}, err
	}

	for _, item := range updated.Exercise.Sets {
		if int(item.SetNumber) == input.SetNumber {
			return AddWorkoutSessionExerciseSetResult{Set: item}, nil
		}
	}

	return AddWorkoutSessionExerciseSetResult{}, ErrWorkoutSessionExerciseSetAlreadyExists
}

func UpdateWorkoutSession(input UpdateWorkoutSessionInput) (WorkoutSessionResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutSessionResult{}, ErrUserNotFound
		}
		return WorkoutSessionResult{}, err
	}
	if !user.IsActive {
		return WorkoutSessionResult{}, ErrUserInactive
	}

	if input.WorkoutID <= 0 {
		return WorkoutSessionResult{}, ErrWorkoutSessionNotFound
	}
	if input.Status == nil && input.StartedAt == nil && input.CompletedAt == nil && input.Notes == nil {
		return WorkoutSessionResult{}, errors.New("no updatable fields provided")
	}

	if _, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID); err != nil {
		return WorkoutSessionResult{}, err
	}

	updates := make([]string, 0, 5)
	args := make([]any, 0, 6)

	if input.Status != nil {
		updates = append(updates, "status = ?")
		args = append(args, strings.TrimSpace(*input.Status))
	}
	if input.StartedAt != nil {
		updates = append(updates, "started_at = ?")
		args = append(args, input.StartedAt.UTC())
	}
	if input.CompletedAt != nil {
		updates = append(updates, "completed_at = ?")
		args = append(args, input.CompletedAt.UTC())
	}
	if input.Notes != nil {
		updates = append(updates, "notes = ?")
		args = append(args, strings.TrimSpace(*input.Notes))
	}
	updates = append(updates, "updated_at = UTC_TIMESTAMP()")

	query := fmt.Sprintf(`UPDATE workout_sessions SET %s WHERE id = ? AND user_id = ?`, strings.Join(updates, ", "))
	args = append(args, input.WorkoutID, input.UserID)

	if _, err := config.DB.Exec(query, args...); err != nil {
		return WorkoutSessionResult{}, err
	}

	session, err := loadWorkoutSessionDetailByIDAndUser(input.UserID, input.WorkoutID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}

	return WorkoutSessionResult{Session: &session}, nil
}

func AbandonWorkoutSession(userID, workoutSessionID int64) (AbandonWorkoutSessionResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return AbandonWorkoutSessionResult{}, err
	}

	if !strings.EqualFold(session.Status, "in_progress") {
		return AbandonWorkoutSessionResult{}, ErrWorkoutSessionNotInProgress
	}

	if _, err := config.DB.Exec(`
		UPDATE workout_sessions
		SET status = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, "abandoned", workoutSessionID, userID); err != nil {
		return AbandonWorkoutSessionResult{}, err
	}

	updated, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return AbandonWorkoutSessionResult{}, err
	}

	return AbandonWorkoutSessionResult{Session: &updated}, nil
}

func DeleteWorkoutSession(userID, workoutSessionID int64) (DeleteWorkoutSessionResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return DeleteWorkoutSessionResult{}, err
	}

	if strings.EqualFold(session.Status, "completed") || strings.EqualFold(session.Status, "abandoned") {
		// keep history unless the caller is an admin path in a future ticket
	}
	if strings.EqualFold(session.Status, "deleted") {
		return DeleteWorkoutSessionResult{}, ErrWorkoutSessionNotFound
	}

	if _, err := config.DB.Exec(`
		UPDATE workout_sessions
		SET status = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, "deleted", workoutSessionID, userID); err != nil {
		return DeleteWorkoutSessionResult{}, err
	}
	session.Status = "deleted"
	now := time.Now().UTC()
	session.UpdatedAt = now
	return DeleteWorkoutSessionResult{Session: &session}, nil
}

func CompleteWorkoutSession(userID, workoutSessionID int64) (WorkoutSessionResult, error) {
	session, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}
	if !strings.EqualFold(session.Status, "in_progress") {
		return WorkoutSessionResult{}, ErrWorkoutSessionNotInProgress
	}

	rows, err := listCompletedWorkoutSessionSetRows(workoutSessionID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}

	completedAt := time.Now().UTC()
	duration := uint(0)
	if !session.StartedAt.IsZero() && completedAt.After(session.StartedAt) {
		duration = uint(completedAt.Sub(session.StartedAt).Seconds())
	}

	totalVolume := 0.0
	hasTotalVolume := false
	rowsByExercise := make(map[int64][]completeWorkoutSessionSetRow)
	for _, item := range rows {
		rowsByExercise[item.ExerciseID] = append(rowsByExercise[item.ExerciseID], item)
		if item.ActualWeightValue != nil && item.ActualReps != nil {
			totalVolume += *item.ActualWeightValue * float64(*item.ActualReps)
			hasTotalVolume = true
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return WorkoutSessionResult{}, err
	}
	defer tx.Rollback()

	totalVolumeArg := any(nil)
	if hasTotalVolume {
		totalVolumeArg = totalVolume
	}

	res, err := tx.Exec(`
		UPDATE workout_sessions
		SET status = ?, completed_at = ?, duration_seconds = ?, total_volume = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ? AND LOWER(status) = 'in_progress'
	`, "completed", completedAt, duration, totalVolumeArg, workoutSessionID, userID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return WorkoutSessionResult{}, err
	}
	if affected == 0 {
		return WorkoutSessionResult{}, ErrWorkoutSessionNotInProgress
	}

	for exerciseID, exerciseRows := range rowsByExercise {
		if len(exerciseRows) == 0 {
			continue
		}

		currentStat, err := getUserExerciseStatSnapshotTx(tx, userID, exerciseID)
		if err != nil {
			return WorkoutSessionResult{}, err
		}

		var lastCompletedSetID int64
		var lastWeightValue *float64
		lastWeightUnit := ""
		var lastReps *uint16

		for _, item := range exerciseRows {
			lastCompletedSetID = item.SessionSetID
			if item.ActualWeightValue != nil {
				if lastWeightValue == nil || *item.ActualWeightValue > *lastWeightValue {
					value := *item.ActualWeightValue
					lastWeightValue = &value
					lastWeightUnit = strings.TrimSpace(item.ActualWeightUnit)
				}
			}
			lastReps = item.ActualReps
		}

		newPBWeightValue := currentStat.PersonalBestWeightValue
		newPBWeightUnit := currentStat.PersonalBestWeightUnit
		newPBReps := currentStat.PersonalBestReps

		for _, item := range exerciseRows {
			achievedAt := completedAt
			if item.CompletedAt != nil {
				achievedAt = item.CompletedAt.UTC()
			}

			if item.ActualWeightValue != nil {
				if newPBWeightValue == nil || *item.ActualWeightValue > *newPBWeightValue {
					value := *item.ActualWeightValue
					newPBWeightValue = &value
					newPBWeightUnit = strings.TrimSpace(item.ActualWeightUnit)
					if _, err := tx.Exec(`
						INSERT INTO user_exercise_personal_records (
							user_id,
							exercise_id,
							record_type,
							value,
							unit,
							achieved_at,
							workout_session_set_id
						)
						VALUES (?, ?, ?, ?, ?, ?, ?)
					`, userID, exerciseID, "weight", *item.ActualWeightValue, strings.TrimSpace(item.ActualWeightUnit), achievedAt, item.SessionSetID); err != nil {
						return WorkoutSessionResult{}, err
					}
				}
			}

			if item.ActualReps != nil {
				if newPBReps == nil || *item.ActualReps > *newPBReps {
					value := *item.ActualReps
					newPBReps = &value
					if _, err := tx.Exec(`
						INSERT INTO user_exercise_personal_records (
							user_id,
							exercise_id,
							record_type,
							value,
							unit,
							achieved_at,
							workout_session_set_id
						)
						VALUES (?, ?, ?, ?, ?, ?, ?)
					`, userID, exerciseID, "reps", float64(*item.ActualReps), "reps", achievedAt, item.SessionSetID); err != nil {
						return WorkoutSessionResult{}, err
					}
				}
			}
		}

		if _, err := tx.Exec(`
			INSERT INTO user_exercise_stats (
				user_id,
				exercise_id,
				last_completed_session_set_id,
				last_weight_value,
				last_weight_unit,
				last_reps,
				personal_best_weight_value,
				personal_best_weight_unit,
				personal_best_reps
			)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE
				last_completed_session_set_id = VALUES(last_completed_session_set_id),
				last_weight_value = VALUES(last_weight_value),
				last_weight_unit = VALUES(last_weight_unit),
				last_reps = VALUES(last_reps),
				personal_best_weight_value = VALUES(personal_best_weight_value),
				personal_best_weight_unit = VALUES(personal_best_weight_unit),
				personal_best_reps = VALUES(personal_best_reps),
				updated_at = UTC_TIMESTAMP()
		`, userID, exerciseID, lastCompletedSetID, nullFloat64Session(lastWeightValue), nullString(lastWeightUnit), nullUint16Session(lastReps), nullFloat64Session(newPBWeightValue), nullString(newPBWeightUnit), nullUint16Session(newPBReps)); err != nil {
			return WorkoutSessionResult{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return WorkoutSessionResult{}, err
	}

	updated, err := loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID)
	if err != nil {
		return WorkoutSessionResult{}, err
	}

	return WorkoutSessionResult{Session: &updated}, nil
}

func loadWorkoutSessionDetailByIDAndUser(userID, workoutSessionID int64) (WorkoutSessionDetail, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutSessionDetail{}, ErrUserNotFound
		}
		return WorkoutSessionDetail{}, err
	}
	if !user.IsActive {
		return WorkoutSessionDetail{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT
			id,
			user_id,
			user_plan_enrollment_id,
			workout_plan_day_id,
			scheduled_weekday_id,
			status,
			started_at,
			completed_at,
			duration_seconds,
			total_volume,
			notes,
			created_at,
			updated_at
		FROM workout_sessions
		WHERE id = ?
		  AND user_id = ?
		LIMIT 1
	`, workoutSessionID, userID)

	session, err := scanWorkoutSessionDetail(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutSessionDetail{}, ErrWorkoutSessionNotFound
		}
		return WorkoutSessionDetail{}, err
	}
	if strings.EqualFold(session.Status, "deleted") {
		return WorkoutSessionDetail{}, ErrWorkoutSessionNotFound
	}

	if err := hydrateWorkoutSessionDetail(&session); err != nil {
		return WorkoutSessionDetail{}, err
	}

	return session, nil
}

func hydrateWorkoutSessionDetail(session *WorkoutSessionDetail) error {
	exercises, err := listWorkoutSessionExercises(session.ID)
	if err != nil {
		return err
	}
	session.Exercises = exercises
	return nil
}

func listCompletedWorkoutSessionSetRows(workoutSessionID int64) ([]completeWorkoutSessionSetRow, error) {
	rows, err := config.DB.Query(`
		SELECT
			wse.exercise_id,
			wss.id,
			wss.set_number,
			wss.actual_reps,
			wss.actual_weight_value,
			wss.actual_weight_unit,
			wss.completed_at
		FROM workout_session_sets wss
		INNER JOIN workout_session_exercises wse ON wse.id = wss.workout_session_exercise_id
		WHERE wse.workout_session_id = ?
		  AND wss.is_completed = 1
		ORDER BY wse.order_index ASC, wss.set_number ASC, wss.completed_at ASC, wss.id ASC
	`, workoutSessionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]completeWorkoutSessionSetRow, 0)
	for rows.Next() {
		var item completeWorkoutSessionSetRow
		var actualReps sql.NullInt64
		var actualWeightValue sql.NullFloat64
		var actualWeightUnit sql.NullString
		var completedAt sql.NullTime

		if err := rows.Scan(&item.ExerciseID, &item.SessionSetID, &item.SetNumber, &actualReps, &actualWeightValue, &actualWeightUnit, &completedAt); err != nil {
			return nil, err
		}
		if actualReps.Valid {
			value := uint16(actualReps.Int64)
			item.ActualReps = &value
		}
		if actualWeightValue.Valid {
			value := actualWeightValue.Float64
			item.ActualWeightValue = &value
		}
		if actualWeightUnit.Valid {
			item.ActualWeightUnit = actualWeightUnit.String
		}
		if completedAt.Valid {
			value := completedAt.Time
			item.CompletedAt = &value
		}

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func getUserExerciseStatSnapshotTx(tx *sql.Tx, userID, exerciseID int64) (userExerciseStatSnapshot, error) {
	row := tx.QueryRow(`
		SELECT personal_best_weight_value, personal_best_weight_unit, personal_best_reps
		FROM user_exercise_stats
		WHERE user_id = ? AND exercise_id = ?
		LIMIT 1
	`, userID, exerciseID)

	var snapshot userExerciseStatSnapshot
	var personalBestWeightValue sql.NullFloat64
	var personalBestWeightUnit sql.NullString
	var personalBestReps sql.NullInt64
	if err := row.Scan(&personalBestWeightValue, &personalBestWeightUnit, &personalBestReps); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return snapshot, nil
		}
		return snapshot, err
	}
	if personalBestWeightValue.Valid {
		value := personalBestWeightValue.Float64
		snapshot.PersonalBestWeightValue = &value
	}
	if personalBestWeightUnit.Valid {
		snapshot.PersonalBestWeightUnit = personalBestWeightUnit.String
	}
	if personalBestReps.Valid {
		value := uint16(personalBestReps.Int64)
		snapshot.PersonalBestReps = &value
	}
	return snapshot, nil
}

func hasInProgressWorkoutSession(userID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'in_progress'
		LIMIT 1
	`, userID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

type userExerciseStatRow struct {
	LastWeightValue *float64
	LastWeightUnit  string
}

func getUserExerciseStatsByExerciseIDs(userID int64, exerciseIDs []int64) (map[int64]userExerciseStatRow, error) {
	stats := make(map[int64]userExerciseStatRow)
	if len(exerciseIDs) == 0 {
		return stats, nil
	}

	placeholders := make([]string, 0, len(exerciseIDs))
	args := make([]any, 0, len(exerciseIDs)+1)
	args = append(args, userID)
	for _, id := range exerciseIDs {
		placeholders = append(placeholders, "?")
		args = append(args, id)
	}

	query := fmt.Sprintf(`
		SELECT exercise_id, last_weight_value, last_weight_unit
		FROM user_exercise_stats
		WHERE user_id = ?
		  AND exercise_id IN (%s)
	`, strings.Join(placeholders, ","))

	rows, err := config.DB.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var exerciseID int64
		var lastWeightValue sql.NullFloat64
		var lastWeightUnit sql.NullString

		if err := rows.Scan(&exerciseID, &lastWeightValue, &lastWeightUnit); err != nil {
			return nil, err
		}

		row := userExerciseStatRow{}
		if lastWeightValue.Valid {
			value := lastWeightValue.Float64
			row.LastWeightValue = &value
		}
		if lastWeightUnit.Valid {
			row.LastWeightUnit = lastWeightUnit.String
		}
		stats[exerciseID] = row
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return stats, nil
}

func getScheduledWeekdayIDForEnrollmentDay(enrollmentID, workoutPlanDayID int64) (*int64, error) {
	row := config.DB.QueryRow(`
		SELECT weekday_id
		FROM user_plan_schedule_days
		WHERE user_plan_enrollment_id = ?
		  AND workout_plan_day_id = ?
		LIMIT 1
	`, enrollmentID, workoutPlanDayID)

	var weekdayID sql.NullInt64
	if err := row.Scan(&weekdayID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	if !weekdayID.Valid {
		return nil, nil
	}
	value := weekdayID.Int64
	return &value, nil
}

func nullUint16Session(value *uint16) any {
	if value == nil {
		return nil
	}
	return *value
}

func nullFloat64Session(value *float64) any {
	if value == nil {
		return nil
	}
	return *value
}

func nullIntPtr(value *int) any {
	if value == nil {
		return nil
	}
	return *value
}

func nullFloat64Ptr(value *float64) any {
	if value == nil {
		return nil
	}
	return *value
}

func boolPtrValue(value *bool) any {
	if value == nil {
		return false
	}
	return *value
}

func planInt64Ptr(value int64) *int64 {
	return &value
}

func scanWorkoutSessionDetail(row interface {
	Scan(dest ...any) error
}) (WorkoutSessionDetail, error) {
	var session WorkoutSessionDetail
	var userPlanEnrollmentID sql.NullInt64
	var workoutPlanDayID sql.NullInt64
	var scheduledWeekdayID sql.NullInt64
	var completedAt sql.NullTime
	var durationSeconds sql.NullInt64
	var totalVolume sql.NullFloat64
	var notes sql.NullString

	if err := row.Scan(
		&session.ID,
		&session.UserID,
		&userPlanEnrollmentID,
		&workoutPlanDayID,
		&scheduledWeekdayID,
		&session.Status,
		&session.StartedAt,
		&completedAt,
		&durationSeconds,
		&totalVolume,
		&notes,
		&session.CreatedAt,
		&session.UpdatedAt,
	); err != nil {
		return WorkoutSessionDetail{}, err
	}

	if userPlanEnrollmentID.Valid {
		value := userPlanEnrollmentID.Int64
		session.UserPlanEnrollmentID = &value
	}
	if workoutPlanDayID.Valid {
		value := workoutPlanDayID.Int64
		session.WorkoutPlanDayID = &value
	}
	if scheduledWeekdayID.Valid {
		value := scheduledWeekdayID.Int64
		session.ScheduledWeekdayID = &value
	}
	if completedAt.Valid {
		value := completedAt.Time
		session.CompletedAt = &value
	}
	if durationSeconds.Valid {
		value := uint(durationSeconds.Int64)
		session.DurationSeconds = &value
	}
	if totalVolume.Valid {
		value := totalVolume.Float64
		session.TotalVolume = &value
	}
	if notes.Valid {
		session.Notes = notes.String
	}

	return session, nil
}

func listWorkoutSessionExercises(workoutSessionID int64) ([]WorkoutSessionExerciseDetail, error) {
	rows, err := config.DB.Query(`
		SELECT
			id,
			workout_session_id,
			exercise_id,
			source_plan_day_exercise_id,
			order_index,
			exercise_name_snapshot,
			COALESCE(notes, ''),
			created_at
		FROM workout_session_exercises
		WHERE workout_session_id = ?
		ORDER BY order_index ASC, id ASC
	`, workoutSessionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]WorkoutSessionExerciseDetail, 0)
	for rows.Next() {
		var item WorkoutSessionExerciseDetail
		var sourcePlanDayExerciseID sql.NullInt64
		var notes string

		if err := rows.Scan(&item.ID, &item.WorkoutSessionID, &item.ExerciseID, &sourcePlanDayExerciseID, &item.OrderIndex, &item.ExerciseNameSnapshot, &notes, &item.CreatedAt); err != nil {
			return nil, err
		}
		item.Notes = strings.TrimSpace(notes)
		if sourcePlanDayExerciseID.Valid {
			value := sourcePlanDayExerciseID.Int64
			item.SourcePlanDayExerciseID = &value
		}

		exercise, err := getExerciseCatalogItemByID(item.ExerciseID)
		if err != nil {
			return nil, err
		}
		item.Exercise = exercise

		sets, err := listWorkoutSessionSets(item.ID)
		if err != nil {
			return nil, err
		}
		item.Sets = sets

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func listWorkoutSessionSets(workoutSessionExerciseID int64) ([]WorkoutSessionSetDetail, error) {
	rows, err := config.DB.Query(`
		SELECT
			id,
			workout_session_exercise_id,
			source_plan_set_id,
			set_number,
			target_reps_min,
			target_reps_max,
			actual_reps,
			target_weight_value,
			target_weight_unit,
			actual_weight_value,
			actual_weight_unit,
			rest_seconds_planned,
			rest_seconds_actual,
			is_completed,
			completed_at,
			created_at
		FROM workout_session_sets
		WHERE workout_session_exercise_id = ?
		ORDER BY set_number ASC, id ASC
	`, workoutSessionExerciseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]WorkoutSessionSetDetail, 0)
	for rows.Next() {
		var item WorkoutSessionSetDetail
		var sourcePlanSetID sql.NullInt64
		var targetRepsMin sql.NullInt64
		var targetRepsMax sql.NullInt64
		var actualReps sql.NullInt64
		var targetWeightValue sql.NullFloat64
		var targetWeightUnit sql.NullString
		var actualWeightValue sql.NullFloat64
		var actualWeightUnit sql.NullString
		var restSecondsPlanned sql.NullInt64
		var restSecondsActual sql.NullInt64
		var completedAt sql.NullTime
		var isCompleted bool

		if err := rows.Scan(
			&item.ID,
			&item.WorkoutSessionExerciseID,
			&sourcePlanSetID,
			&item.SetNumber,
			&targetRepsMin,
			&targetRepsMax,
			&actualReps,
			&targetWeightValue,
			&targetWeightUnit,
			&actualWeightValue,
			&actualWeightUnit,
			&restSecondsPlanned,
			&restSecondsActual,
			&isCompleted,
			&completedAt,
			&item.CreatedAt,
		); err != nil {
			return nil, err
		}

		item.IsCompleted = isCompleted
		if sourcePlanSetID.Valid {
			value := sourcePlanSetID.Int64
			item.SourcePlanSetID = &value
		}
		if targetRepsMin.Valid {
			value := uint16(targetRepsMin.Int64)
			item.TargetRepsMin = &value
		}
		if targetRepsMax.Valid {
			value := uint16(targetRepsMax.Int64)
			item.TargetRepsMax = &value
		}
		if actualReps.Valid {
			value := uint16(actualReps.Int64)
			item.ActualReps = &value
		}
		if targetWeightValue.Valid {
			value := targetWeightValue.Float64
			item.TargetWeightValue = &value
		}
		if targetWeightUnit.Valid {
			item.TargetWeightUnit = targetWeightUnit.String
		}
		if actualWeightValue.Valid {
			value := actualWeightValue.Float64
			item.ActualWeightValue = &value
		}
		if actualWeightUnit.Valid {
			item.ActualWeightUnit = actualWeightUnit.String
		}
		if restSecondsPlanned.Valid {
			value := uint(restSecondsPlanned.Int64)
			item.RestSecondsPlanned = &value
		}
		if restSecondsActual.Valid {
			value := uint(restSecondsActual.Int64)
			item.RestSecondsActual = &value
		}
		if completedAt.Valid {
			value := completedAt.Time
			item.CompletedAt = &value
		}

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}
