package services

import (
	"database/sql"
	"errors"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

type MyPlanEnrollmentItem struct {
	ID            int64             `json:"id"`
	UserID        int64             `json:"user_id"`
	WorkoutPlanID int64             `json:"workout_plan_id"`
	Status        string            `json:"status"`
	StartedOn     time.Time         `json:"started_on"`
	EndedOn       *time.Time        `json:"ended_on,omitempty"`
	CreatedAt     time.Time         `json:"created_at"`
	UpdatedAt     time.Time         `json:"updated_at"`
	Plan          WorkoutPlanDetail `json:"plan"`
}

type MyPlanScheduleItem struct {
	ID        int64                 `json:"id"`
	Weekday   models.Weekday        `json:"weekday"`
	PlanDay   models.WorkoutPlanDay `json:"plan_day"`
	CreatedAt time.Time             `json:"created_at"`
}

type MyPlanCurrentResult struct {
	Enrollment MyPlanEnrollmentItem `json:"enrollment"`
	Schedule   []MyPlanScheduleItem `json:"schedule"`
}

type MyPlanScheduleResult struct {
	EnrollmentID int64                `json:"enrollment_id"`
	Schedule     []MyPlanScheduleItem `json:"schedule"`
}

type MyPlanTodayWorkoutStatusResult struct {
	IsWorkoutDay     bool                   `json:"is_workout_day"`
	AlreadyCompleted bool                   `json:"already_completed"`
	PlanDay          *models.WorkoutPlanDay `json:"plan_day,omitempty"`
	Action           string                 `json:"action"`
}

type MyPlanWeekDayStatus struct {
	Weekday      models.Weekday         `json:"weekday"`
	IsWorkoutDay bool                   `json:"is_workout_day"`
	PlanDay      *models.WorkoutPlanDay `json:"plan_day,omitempty"`
}

type MyPlanWeekScheduleResult struct {
	Week []MyPlanWeekDayStatus `json:"week"`
}

type CreateMyPlanScheduleInput struct {
	UserID       int64
	EnrollmentID int64
	Items        []CreateMyPlanScheduleItem
}

type CreateMyPlanScheduleItem struct {
	WorkoutPlanDayID int64 `json:"workout_plan_day_id"`
	WeekdayID        int64 `json:"weekday_id"`
}

type UpdateMyPlanScheduleDayInput struct {
	UserID        int64
	EnrollmentID  int64
	ScheduleDayID int64
	WeekdayID     int64
}

type DeleteMyPlanScheduleDayInput struct {
	UserID        int64
	EnrollmentID  int64
	ScheduleDayID int64
}

type CreateMyPlanEnrollmentInput struct {
	UserID        int64
	WorkoutPlanID int64
	StartedOn     time.Time
}

type UpdateMyPlanEnrollmentInput struct {
	UserID       int64
	EnrollmentID int64
	Status       string
	StartedOn    time.Time
	EndedOn      *time.Time
}

type PatchMyPlanEnrollmentInput struct {
	UserID       int64
	EnrollmentID int64
	Status       *string
	StartedOn    *time.Time
	EndedOn      *time.Time
}

var ErrMyPlanEnrollmentNotFound = errors.New("my plan enrollment not found")
var ErrMyPlanEnrollmentAlreadyActive = errors.New("my plan enrollment already active")
var ErrMyPlanScheduleAlreadyExists = errors.New("my plan schedule already exists")
var ErrMyPlanScheduleNotFound = errors.New("my plan schedule not found")
var ErrMyPlanScheduleDayDuplicate = errors.New("my plan schedule day duplicate")

func GetMyPlanEnrollmentByID(userID, enrollmentID int64) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	return getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
}

func CreateMyPlanEnrollment(input CreateMyPlanEnrollmentInput) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	if input.WorkoutPlanID <= 0 {
		return MyPlanEnrollmentItem{}, ErrWorkoutPlanNotFound
	}
	if input.StartedOn.IsZero() {
		return MyPlanEnrollmentItem{}, errors.New("started on is required")
	}

	if _, err := GetWorkoutPlanDetailByID(input.WorkoutPlanID); err != nil {
		if errors.Is(err, ErrWorkoutPlanNotFound) {
			return MyPlanEnrollmentItem{}, ErrWorkoutPlanNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	activeExists, err := userHasActivePlanEnrollment(input.UserID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if activeExists {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentAlreadyActive
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO user_plan_enrollments (
			user_id,
			workout_plan_id,
			status,
			started_on,
			ended_on
		)
		VALUES (?, ?, ?, ?, NULL)
	`, input.UserID, input.WorkoutPlanID, "active", input.StartedOn.Format("2006-01-02"))
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	return getMyPlanEnrollmentByID(insertID)
}

func UpdateMyPlanEnrollment(input UpdateMyPlanEnrollmentInput) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	existing, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	newStatus := normalizeEnrollmentStatus(input.Status)
	if newStatus == "" {
		return MyPlanEnrollmentItem{}, errors.New("status is required")
	}
	if input.StartedOn.IsZero() {
		return MyPlanEnrollmentItem{}, errors.New("started on is required")
	}

	var newEndedOn *time.Time
	if input.EndedOn != nil {
		ended := *input.EndedOn
		newEndedOn = &ended
	}

	if newStatus == "active" && existing.Status != "active" {
		activeExists, err := userHasActivePlanEnrollmentExcept(input.UserID, input.EnrollmentID)
		if err != nil {
			return MyPlanEnrollmentItem{}, err
		}
		if activeExists {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentAlreadyActive
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_plan_enrollments
		SET status = ?, started_on = ?, ended_on = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, newStatus, input.StartedOn.Format("2006-01-02"), newEndedOn, input.EnrollmentID, input.UserID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if rowsAffected == 0 {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	return getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
}

func PatchMyPlanEnrollment(input PatchMyPlanEnrollmentInput) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	existing, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	newStatus := existing.Status
	if input.Status != nil {
		newStatus = normalizeEnrollmentStatus(*input.Status)
		if newStatus == "" {
			return MyPlanEnrollmentItem{}, errors.New("status is required")
		}
	}

	newStartedOn := existing.StartedOn
	if input.StartedOn != nil {
		newStartedOn = *input.StartedOn
		if newStartedOn.IsZero() {
			return MyPlanEnrollmentItem{}, errors.New("started on is required")
		}
	}

	newEndedOn := existing.EndedOn
	if input.EndedOn != nil {
		ended := *input.EndedOn
		newEndedOn = &ended
	}

	if newStatus == "active" && existing.Status != "active" {
		activeExists, err := userHasActivePlanEnrollmentExcept(input.UserID, input.EnrollmentID)
		if err != nil {
			return MyPlanEnrollmentItem{}, err
		}
		if activeExists {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentAlreadyActive
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_plan_enrollments
		SET status = ?, started_on = ?, ended_on = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, newStatus, newStartedOn.Format("2006-01-02"), newEndedOn, input.EnrollmentID, input.UserID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if rowsAffected == 0 {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	return getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
}

func CancelMyPlanEnrollment(userID, enrollmentID int64) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	existing, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	endedOn := existing.EndedOn
	if endedOn == nil {
		now := time.Now().UTC()
		endedOn = &now
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_plan_enrollments
		SET status = 'cancelled', ended_on = COALESCE(ended_on, UTC_TIMESTAMP()), updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, enrollmentID, userID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if rowsAffected == 0 {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	updated, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	if updated.EndedOn == nil {
		updated.EndedOn = endedOn
	}

	return updated, nil
}

func CompleteMyPlanEnrollment(userID, enrollmentID int64) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	existing, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	endedOn := existing.EndedOn
	if endedOn == nil {
		now := time.Now().UTC()
		endedOn = &now
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_plan_enrollments
		SET status = 'completed', ended_on = COALESCE(ended_on, UTC_TIMESTAMP()), updated_at = UTC_TIMESTAMP()
		WHERE id = ? AND user_id = ?
	`, enrollmentID, userID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if rowsAffected == 0 {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	updated, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	if updated.EndedOn == nil {
		updated.EndedOn = endedOn
	}

	return updated, nil
}

func DeleteMyPlanEnrollment(userID, enrollmentID int64) (MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrUserNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}
	if !user.IsActive {
		return MyPlanEnrollmentItem{}, ErrUserInactive
	}

	existing, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	var sessionCount int
	if err := config.DB.QueryRow(`
		SELECT COUNT(*)
		FROM workout_sessions
		WHERE user_plan_enrollment_id = ?
	`, enrollmentID).Scan(&sessionCount); err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if sessionCount > 0 {
		return MyPlanEnrollmentItem{}, errors.New("enrollment has workout history")
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM user_plan_enrollments
		WHERE id = ? AND user_id = ?
	`, enrollmentID, userID)
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanEnrollmentItem{}, err
	}
	if rowsAffected == 0 {
		return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	return existing, nil
}

func GetCurrentMyPlanEnrollment(userID int64) (MyPlanCurrentResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanCurrentResult{}, ErrUserNotFound
		}
		return MyPlanCurrentResult{}, err
	}
	if !user.IsActive {
		return MyPlanCurrentResult{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT
			e.id,
			e.user_id,
			e.workout_plan_id,
			e.status,
			e.started_on,
			e.ended_on,
			e.created_at,
			e.updated_at,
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
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		INNER JOIN plan_categories c ON c.id = p.category_id
		LEFT JOIN exercise_difficulty_levels d ON d.id = p.difficulty_level_id
		WHERE e.user_id = ?
		  AND LOWER(e.status) = 'active'
		  AND p.is_active = 1
		ORDER BY e.started_on DESC, e.id DESC
		LIMIT 1
	`, userID)

	enrollment, err := scanMyPlanEnrollmentRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanCurrentResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanCurrentResult{}, err
	}

	schedule, err := listMyPlanScheduleItems(enrollment.ID)
	if err != nil {
		return MyPlanCurrentResult{}, err
	}

	return MyPlanCurrentResult{
		Enrollment: enrollment,
		Schedule:   schedule,
	}, nil
}

func CreateMyPlanSchedule(input CreateMyPlanScheduleInput) (MyPlanScheduleResult, error) {
	return mutateMyPlanSchedule(input, true)
}

func ReplaceMyPlanSchedule(input CreateMyPlanScheduleInput) (MyPlanScheduleResult, error) {
	return mutateMyPlanSchedule(input, false)
}

func UpdateMyPlanScheduleDay(input UpdateMyPlanScheduleDayInput) (MyPlanScheduleResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrUserNotFound
		}
		return MyPlanScheduleResult{}, err
	}
	if !user.IsActive {
		return MyPlanScheduleResult{}, ErrUserInactive
	}

	if input.WeekdayID <= 0 {
		return MyPlanScheduleResult{}, errors.New("weekday id is required")
	}

	enrollment, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanScheduleResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, user_plan_enrollment_id, workout_plan_day_id, weekday_id, created_at
		FROM user_plan_schedule_days
		WHERE id = ?
		  AND user_plan_enrollment_id = ?
	`, input.ScheduleDayID, enrollment.ID)

	var existingID, existingEnrollmentID, workoutPlanDayID, currentWeekdayID int64
	var createdAt time.Time
	if err := row.Scan(&existingID, &existingEnrollmentID, &workoutPlanDayID, &currentWeekdayID, &createdAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrMyPlanScheduleNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	if currentWeekdayID == input.WeekdayID {
		schedule, err := listMyPlanScheduleItems(enrollment.ID)
		if err != nil {
			return MyPlanScheduleResult{}, err
		}
		return MyPlanScheduleResult{
			EnrollmentID: enrollment.ID,
			Schedule:     schedule,
		}, nil
	}

	if _, err := getWeekdayByID(input.WeekdayID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, errors.New("weekday not found")
		}
		return MyPlanScheduleResult{}, err
	}

	var duplicateID int64
	dupErr := config.DB.QueryRow(`
		SELECT id
		FROM user_plan_schedule_days
		WHERE user_plan_enrollment_id = ?
		  AND weekday_id = ?
		  AND id <> ?
		LIMIT 1
	`, enrollment.ID, input.WeekdayID, input.ScheduleDayID).Scan(&duplicateID)
	if dupErr == nil {
		return MyPlanScheduleResult{}, ErrMyPlanScheduleDayDuplicate
	}
	if !errors.Is(dupErr, sql.ErrNoRows) {
		return MyPlanScheduleResult{}, dupErr
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanScheduleResult{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE user_plan_schedule_days
		SET weekday_id = ?
		WHERE id = ?
		  AND user_plan_enrollment_id = ?
	`, input.WeekdayID, input.ScheduleDayID, enrollment.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return MyPlanScheduleResult{}, err
	}
	if rowsAffected == 0 {
		return MyPlanScheduleResult{}, ErrMyPlanScheduleNotFound
	}

	if err := tx.Commit(); err != nil {
		return MyPlanScheduleResult{}, err
	}

	schedule, err := listMyPlanScheduleItems(enrollment.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}

	return MyPlanScheduleResult{
		EnrollmentID: enrollment.ID,
		Schedule:     schedule,
	}, nil
}

func DeleteMyPlanScheduleDay(input DeleteMyPlanScheduleDayInput) (MyPlanScheduleResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrUserNotFound
		}
		return MyPlanScheduleResult{}, err
	}
	if !user.IsActive {
		return MyPlanScheduleResult{}, ErrUserInactive
	}

	enrollment, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanScheduleResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id
		FROM user_plan_schedule_days
		WHERE id = ?
		  AND user_plan_enrollment_id = ?
	`, input.ScheduleDayID, enrollment.ID)

	var existingID int64
	if err := row.Scan(&existingID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrMyPlanScheduleNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	if _, err := config.DB.Exec(`
		DELETE FROM user_plan_schedule_days
		WHERE id = ?
		  AND user_plan_enrollment_id = ?
	`, input.ScheduleDayID, enrollment.ID); err != nil {
		return MyPlanScheduleResult{}, err
	}

	schedule, err := listMyPlanScheduleItems(enrollment.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}

	return MyPlanScheduleResult{
		EnrollmentID: enrollment.ID,
		Schedule:     schedule,
	}, nil
}

func mutateMyPlanSchedule(input CreateMyPlanScheduleInput, rejectExisting bool) (MyPlanScheduleResult, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrUserNotFound
		}
		return MyPlanScheduleResult{}, err
	}
	if !user.IsActive {
		return MyPlanScheduleResult{}, ErrUserInactive
	}

	enrollment, err := getMyPlanEnrollmentByIDForUser(input.UserID, input.EnrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanScheduleResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	if rejectExisting {
		if existingCount, err := countMyPlanScheduleItems(enrollment.ID); err != nil {
			return MyPlanScheduleResult{}, err
		} else if existingCount > 0 {
			return MyPlanScheduleResult{}, ErrMyPlanScheduleAlreadyExists
		}
	}

	seenWeekdays := map[int64]struct{}{}
	seenPlanDays := map[int64]struct{}{}
	for _, item := range input.Items {
		if item.WorkoutPlanDayID <= 0 || item.WeekdayID <= 0 {
			return MyPlanScheduleResult{}, errors.New("schedule items must include valid ids")
		}
		if _, exists := seenWeekdays[item.WeekdayID]; exists {
			return MyPlanScheduleResult{}, errors.New("weekday id cannot repeat")
		}
		if _, exists := seenPlanDays[item.WorkoutPlanDayID]; exists {
			return MyPlanScheduleResult{}, errors.New("workout plan day id cannot repeat")
		}
		seenWeekdays[item.WeekdayID] = struct{}{}
		seenPlanDays[item.WorkoutPlanDayID] = struct{}{}
	}

	validPlanDayIDs, err := getWorkoutPlanDayIDsForPlan(enrollment.Plan.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}
	if len(validPlanDayIDs) == 0 {
		return MyPlanScheduleResult{}, errors.New("selected plan has no saved days")
	}
	if len(validPlanDayIDs) != int(enrollment.Plan.DaysPerWeek) {
		if err := syncWorkoutPlanDaysPerWeekToSavedDays(enrollment.Plan.ID, len(validPlanDayIDs)); err != nil {
			return MyPlanScheduleResult{}, err
		}
		enrollment.Plan.DaysPerWeek = uint8(len(validPlanDayIDs))
	}
	if len(input.Items) != len(validPlanDayIDs) {
		return MyPlanScheduleResult{}, errors.New("schedule item count must match the saved plan day count")
	}

	validDaySet := map[int64]struct{}{}
	for _, id := range validPlanDayIDs {
		validDaySet[id] = struct{}{}
	}
	for _, item := range input.Items {
		if _, ok := validDaySet[item.WorkoutPlanDayID]; !ok {
			return MyPlanScheduleResult{}, errors.New("all plan days must belong to the selected plan")
		}
		if _, err := getWeekdayByID(item.WeekdayID); err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return MyPlanScheduleResult{}, errors.New("weekday not found")
			}
			return MyPlanScheduleResult{}, err
		}
	}

	tx, err := config.BeginTx()
	if err != nil {
		return MyPlanScheduleResult{}, err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`
		DELETE FROM user_plan_schedule_days
		WHERE user_plan_enrollment_id = ?
	`, enrollment.ID); err != nil {
		return MyPlanScheduleResult{}, err
	}

	for _, item := range input.Items {
		if _, err := tx.Exec(`
			INSERT INTO user_plan_schedule_days (
				user_plan_enrollment_id,
				workout_plan_day_id,
				weekday_id
			)
			VALUES (?, ?, ?)
		`, enrollment.ID, item.WorkoutPlanDayID, item.WeekdayID); err != nil {
			return MyPlanScheduleResult{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return MyPlanScheduleResult{}, err
	}

	schedule, err := listMyPlanScheduleItems(enrollment.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}

	return MyPlanScheduleResult{
		EnrollmentID: enrollment.ID,
		Schedule:     schedule,
	}, nil
}

func GetMyPlanSchedule(userID, enrollmentID int64) (MyPlanScheduleResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanScheduleResult{}, ErrUserNotFound
		}
		return MyPlanScheduleResult{}, err
	}
	if !user.IsActive {
		return MyPlanScheduleResult{}, ErrUserInactive
	}

	enrollment, err := getMyPlanEnrollmentByIDForUser(userID, enrollmentID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanScheduleResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanScheduleResult{}, err
	}

	schedule, err := listMyPlanScheduleItems(enrollment.ID)
	if err != nil {
		return MyPlanScheduleResult{}, err
	}

	return MyPlanScheduleResult{
		EnrollmentID: enrollment.ID,
		Schedule:     schedule,
	}, nil
}

func GetMyPlanTodayWorkoutStatus(userID int64) (MyPlanTodayWorkoutStatusResult, error) {
	enrollmentResult, err := GetCurrentMyPlanEnrollment(userID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanTodayWorkoutStatusResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanTodayWorkoutStatusResult{}, err
	}

	todaySortOrder := weekdaySortOrderFromTime(time.Now().Weekday())
	schedule := enrollmentResult.Schedule
	if len(schedule) == 0 {
		return MyPlanTodayWorkoutStatusResult{}, ErrMyPlanScheduleNotFound
	}

	todayItem := findScheduleItemByWeekdaySortOrder(schedule, todaySortOrder)
	completedToday, err := workoutSessionCompletedToday(userID, enrollmentResult.Enrollment.ID)
	if err != nil {
		return MyPlanTodayWorkoutStatusResult{}, err
	}

	if todayItem != nil {
		action := "start_workout"
		if completedToday {
			action = "already_completed"
		}
		planDay := todayItem.PlanDay
		return MyPlanTodayWorkoutStatusResult{
			IsWorkoutDay:     true,
			AlreadyCompleted: completedToday,
			PlanDay:          &planDay,
			Action:           action,
		}, nil
	}

	nextItem := findNextScheduleItem(schedule, todaySortOrder)
	if nextItem == nil {
		return MyPlanTodayWorkoutStatusResult{}, ErrMyPlanScheduleNotFound
	}
	planDay := nextItem.PlanDay
	return MyPlanTodayWorkoutStatusResult{
		IsWorkoutDay:     false,
		AlreadyCompleted: false,
		PlanDay:          &planDay,
		Action:           "next_workout_day",
	}, nil
}

func GetMyPlanCurrentWeek(userID int64) (MyPlanWeekScheduleResult, error) {
	enrollmentResult, err := GetCurrentMyPlanEnrollment(userID)
	if err != nil {
		if errors.Is(err, ErrMyPlanEnrollmentNotFound) {
			return MyPlanWeekScheduleResult{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanWeekScheduleResult{}, err
	}

	weekdays, err := listWeekdays()
	if err != nil {
		return MyPlanWeekScheduleResult{}, err
	}

	planDayBySortOrder := map[uint8]models.WorkoutPlanDay{}
	for _, item := range enrollmentResult.Schedule {
		planDayBySortOrder[item.Weekday.SortOrder] = item.PlanDay
	}

	week := make([]MyPlanWeekDayStatus, 0, len(weekdays))
	for _, weekday := range weekdays {
		status := MyPlanWeekDayStatus{
			Weekday:      weekday,
			IsWorkoutDay: false,
		}
		if planDay, ok := planDayBySortOrder[weekday.SortOrder]; ok {
			planDayCopy := planDay
			status.IsWorkoutDay = true
			status.PlanDay = &planDayCopy
		}
		week = append(week, status)
	}

	return MyPlanWeekScheduleResult{
		Week: week,
	}, nil
}

func ListMyPlanEnrollments(userID int64, status string) ([]MyPlanEnrollmentItem, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	if !user.IsActive {
		return nil, ErrUserInactive
	}

	status = strings.TrimSpace(status)

	whereClauses := []string{"e.user_id = ?"}
	args := []any{userID}

	if status != "" {
		whereClauses = append(whereClauses, "LOWER(e.status) = LOWER(?)")
		args = append(args, status)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	rows, err := config.DB.Query(`
		SELECT
			e.id,
			e.user_id,
			e.workout_plan_id,
			e.status,
			e.started_on,
			e.ended_on,
			e.created_at,
			e.updated_at,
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
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		INNER JOIN plan_categories c ON c.id = p.category_id
		LEFT JOIN exercise_difficulty_levels d ON d.id = p.difficulty_level_id
		WHERE `+whereSQL+`
		ORDER BY e.started_on DESC, e.ended_on DESC, e.id DESC
	`, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]MyPlanEnrollmentItem, 0)
	for rows.Next() {
		item, err := scanMyPlanEnrollmentRow(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func listMyPlanScheduleItems(enrollmentID int64) ([]MyPlanScheduleItem, error) {
	rows, err := config.DB.Query(`
		SELECT
			s.id,
			s.created_at,
			w.id,
			w.code,
			w.name,
			w.sort_order,
			w.created_at,
			d.id,
			d.workout_plan_id,
			d.day_number,
			d.title,
			COALESCE(d.description, ''),
			d.created_at
		FROM user_plan_schedule_days s
		INNER JOIN weekdays w ON w.id = s.weekday_id
		INNER JOIN workout_plan_days d ON d.id = s.workout_plan_day_id
		WHERE s.user_plan_enrollment_id = ?
		ORDER BY w.sort_order ASC, d.day_number ASC, s.id ASC
	`, enrollmentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]MyPlanScheduleItem, 0)
	for rows.Next() {
		var item MyPlanScheduleItem
		if err := rows.Scan(
			&item.ID,
			&item.CreatedAt,
			&item.Weekday.ID,
			&item.Weekday.Code,
			&item.Weekday.Name,
			&item.Weekday.SortOrder,
			&item.Weekday.CreatedAt,
			&item.PlanDay.ID,
			&item.PlanDay.WorkoutPlanID,
			&item.PlanDay.DayNumber,
			&item.PlanDay.Title,
			&item.PlanDay.Description,
			&item.PlanDay.CreatedAt,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func countMyPlanScheduleItems(enrollmentID int64) (int, error) {
	var count int
	if err := config.DB.QueryRow(`
		SELECT COUNT(*)
		FROM user_plan_schedule_days
		WHERE user_plan_enrollment_id = ?
	`, enrollmentID).Scan(&count); err != nil {
		return 0, err
	}
	return count, nil
}

func getWorkoutPlanDayIDsForPlan(planID int64) ([]int64, error) {
	rows, err := config.DB.Query(`
		SELECT id
		FROM workout_plan_days
		WHERE workout_plan_id = ?
		ORDER BY day_number ASC, id ASC
	`, planID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	ids := make([]int64, 0)
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return ids, nil
}

func getWeekdayByID(id int64) (models.Weekday, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, sort_order, created_at
		FROM weekdays
		WHERE id = ?
	`, id)

	var weekday models.Weekday
	if err := row.Scan(&weekday.ID, &weekday.Code, &weekday.Name, &weekday.SortOrder, &weekday.CreatedAt); err != nil {
		return models.Weekday{}, err
	}
	return weekday, nil
}

func listWeekdays() ([]models.Weekday, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, sort_order, created_at
		FROM weekdays
		ORDER BY sort_order ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]models.Weekday, 0)
	for rows.Next() {
		var weekday models.Weekday
		if err := rows.Scan(&weekday.ID, &weekday.Code, &weekday.Name, &weekday.SortOrder, &weekday.CreatedAt); err != nil {
			return nil, err
		}
		items = append(items, weekday)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func weekdaySortOrderFromTime(day time.Weekday) uint8 {
	switch day {
	case time.Monday:
		return 1
	case time.Tuesday:
		return 2
	case time.Wednesday:
		return 3
	case time.Thursday:
		return 4
	case time.Friday:
		return 5
	case time.Saturday:
		return 6
	default:
		return 7
	}
}

func findScheduleItemByWeekdaySortOrder(schedule []MyPlanScheduleItem, sortOrder uint8) *MyPlanScheduleItem {
	for i := range schedule {
		if schedule[i].Weekday.SortOrder == sortOrder {
			return &schedule[i]
		}
	}
	return nil
}

func findNextScheduleItem(schedule []MyPlanScheduleItem, sortOrder uint8) *MyPlanScheduleItem {
	if len(schedule) == 0 {
		return nil
	}

	for i := range schedule {
		if schedule[i].Weekday.SortOrder > sortOrder {
			return &schedule[i]
		}
	}

	return &schedule[0]
}

func workoutSessionCompletedToday(userID, enrollmentID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT id
		FROM workout_sessions
		WHERE user_id = ?
		  AND user_plan_enrollment_id = ?
		  AND status = 'completed'
		  AND DATE(completed_at) = UTC_DATE()
		LIMIT 1
	`, userID, enrollmentID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}

	return true, nil
}

func userHasActivePlanEnrollment(userID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT e.id
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		WHERE e.user_id = ?
		  AND LOWER(e.status) = 'active'
		  AND p.is_active = 1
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

func userHasActivePlanEnrollmentExcept(userID, enrollmentID int64) (bool, error) {
	var id int64
	err := config.DB.QueryRow(`
		SELECT e.id
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		WHERE e.user_id = ?
		  AND e.id <> ?
		  AND LOWER(e.status) = 'active'
		  AND p.is_active = 1
		LIMIT 1
	`, userID, enrollmentID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}

	return true, nil
}

func getMyPlanEnrollmentByIDForUser(userID, enrollmentID int64) (MyPlanEnrollmentItem, error) {
	row := config.DB.QueryRow(`
		SELECT
			e.id,
			e.user_id,
			e.workout_plan_id,
			e.status,
			e.started_on,
			e.ended_on,
			e.created_at,
			e.updated_at,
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
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		INNER JOIN plan_categories c ON c.id = p.category_id
		LEFT JOIN exercise_difficulty_levels d ON d.id = p.difficulty_level_id
		WHERE e.id = ? AND e.user_id = ?
		LIMIT 1
	`, enrollmentID, userID)

	item, err := scanMyPlanEnrollmentRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	return item, nil
}

func normalizeEnrollmentStatus(status string) string {
	return strings.ToLower(strings.TrimSpace(status))
}

func getMyPlanEnrollmentByID(id int64) (MyPlanEnrollmentItem, error) {
	row := config.DB.QueryRow(`
		SELECT
			e.id,
			e.user_id,
			e.workout_plan_id,
			e.status,
			e.started_on,
			e.ended_on,
			e.created_at,
			e.updated_at,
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
		FROM user_plan_enrollments e
		INNER JOIN workout_plans p ON p.id = e.workout_plan_id
		INNER JOIN plan_categories c ON c.id = p.category_id
		LEFT JOIN exercise_difficulty_levels d ON d.id = p.difficulty_level_id
		WHERE e.id = ?
		LIMIT 1
	`, id)

	item, err := scanMyPlanEnrollmentRow(row)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return MyPlanEnrollmentItem{}, ErrMyPlanEnrollmentNotFound
		}
		return MyPlanEnrollmentItem{}, err
	}

	return item, nil
}

type myPlanEnrollmentScanner interface {
	Scan(dest ...any) error
}

func scanMyPlanEnrollmentRow(row myPlanEnrollmentScanner) (MyPlanEnrollmentItem, error) {
	var item MyPlanEnrollmentItem
	var endedOn sql.NullTime
	var description sql.NullString
	var difficultyLevelID sql.NullInt64
	var difficultyID sql.NullInt64
	var difficultyCode sql.NullString
	var difficultyName sql.NullString
	var difficultyCreatedAt sql.NullTime

	if err := row.Scan(
		&item.ID,
		&item.UserID,
		&item.WorkoutPlanID,
		&item.Status,
		&item.StartedOn,
		&endedOn,
		&item.CreatedAt,
		&item.UpdatedAt,
		&item.Plan.ID,
		&item.Plan.Name,
		&item.Plan.Slug,
		&item.Plan.CategoryID,
		&item.Plan.DaysPerWeek,
		&description,
		&difficultyLevelID,
		&item.Plan.IsActive,
		&item.Plan.CreatedAt,
		&item.Plan.UpdatedAt,
		&item.Plan.Category.ID,
		&item.Plan.Category.Code,
		&item.Plan.Category.Name,
		&item.Plan.Category.CreatedAt,
		&difficultyID,
		&difficultyCode,
		&difficultyName,
		&difficultyCreatedAt,
	); err != nil {
		return MyPlanEnrollmentItem{}, err
	}

	if endedOn.Valid {
		item.EndedOn = &endedOn.Time
	}
	if description.Valid {
		item.Plan.Description = description.String
	}
	if difficultyLevelID.Valid {
		item.Plan.DifficultyLevelID = &difficultyLevelID.Int64
		if difficultyID.Valid && difficultyCode.Valid && difficultyName.Valid && difficultyCreatedAt.Valid {
			item.Plan.DifficultyLevel = &models.ExerciseDifficultyLevel{
				ID:        difficultyID.Int64,
				Code:      difficultyCode.String,
				Name:      difficultyName.String,
				CreatedAt: difficultyCreatedAt.Time,
			}
		}
	}

	return item, nil
}
