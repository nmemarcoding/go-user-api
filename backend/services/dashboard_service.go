package services

import (
	"database/sql"
	"errors"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

type DashboardGoalProgress struct {
	GoalWeight       *float64 `json:"goal_weight,omitempty"`
	DifferenceToGoal *float64 `json:"difference_to_goal,omitempty"`
	StartingWeight   *float64 `json:"starting_weight,omitempty"`
	TotalChange      *float64 `json:"total_change,omitempty"`
}

type DashboardQuickStats struct {
	CompletedWorkoutsTotal    int        `json:"completed_workouts_total"`
	CompletedWorkoutsThisWeek int        `json:"completed_workouts_this_week"`
	PlannedWorkoutsThisWeek   int        `json:"planned_workouts_this_week"`
	LastWorkoutAt             *time.Time `json:"last_workout_at,omitempty"`
}

type DashboardRecentWorkout struct {
	ID               int64                  `json:"id"`
	Status           string                 `json:"status"`
	StartedAt        time.Time              `json:"started_at"`
	CompletedAt      *time.Time             `json:"completed_at,omitempty"`
	DurationSeconds  *uint                  `json:"duration_seconds,omitempty"`
	TotalVolume      *float64               `json:"total_volume,omitempty"`
	Notes            string                 `json:"notes,omitempty"`
	CreatedAt        time.Time              `json:"created_at"`
	WorkoutPlanDay   *models.WorkoutPlanDay `json:"workout_plan_day,omitempty"`
	ScheduledWeekday *models.Weekday        `json:"scheduled_weekday,omitempty"`
}

type DashboardSummary struct {
	CurrentPlan    *MyPlanCurrentResult            `json:"current_plan,omitempty"`
	TodayStatus    *MyPlanTodayWorkoutStatusResult `json:"today_status,omitempty"`
	CurrentWeight  *float64                        `json:"current_weight,omitempty"`
	GoalProgress   *DashboardGoalProgress          `json:"goal_progress,omitempty"`
	RecentWorkouts []DashboardRecentWorkout        `json:"recent_workouts"`
	QuickStats     DashboardQuickStats             `json:"quick_stats"`
}

type DashboardStatsResult struct {
	TotalWorkoutsCompleted int     `json:"total_workouts_completed"`
	WorkoutsThisWeek       int     `json:"workouts_this_week"`
	TotalVolumeLast30Days  float64 `json:"total_volume_last_30_days"`
	CurrentStreak          int     `json:"current_streak"`
}

func GetDashboardSummary(userID int64) (DashboardSummary, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return DashboardSummary{}, ErrUserNotFound
		}
		return DashboardSummary{}, err
	}
	if !user.IsActive {
		return DashboardSummary{}, ErrUserInactive
	}

	summary := DashboardSummary{
		RecentWorkouts: make([]DashboardRecentWorkout, 0),
	}

	if currentPlan, err := GetCurrentMyPlanEnrollment(userID); err == nil {
		currentPlanCopy := currentPlan
		summary.CurrentPlan = &currentPlanCopy

		if todayStatus, todayErr := GetMyPlanTodayWorkoutStatus(userID); todayErr == nil {
			todayCopy := todayStatus
			summary.TodayStatus = &todayCopy
		} else if !errors.Is(todayErr, ErrMyPlanEnrollmentNotFound) && !errors.Is(todayErr, ErrMyPlanScheduleNotFound) {
			return DashboardSummary{}, todayErr
		}
	} else if !errors.Is(err, ErrMyPlanEnrollmentNotFound) {
		return DashboardSummary{}, err
	}

	weightProgress, err := GetUserWeightProgressSummary(userID)
	if err != nil && !errors.Is(err, ErrProfileNotFound) {
		return DashboardSummary{}, err
	}
	if err == nil {
		summary.CurrentWeight = weightProgress.CurrentWeight
		summary.GoalProgress = &DashboardGoalProgress{
			GoalWeight:       weightProgress.GoalWeight,
			DifferenceToGoal: weightProgress.DifferenceToGoal,
			StartingWeight:   weightProgress.StartingWeight,
			TotalChange:      weightProgress.TotalChange,
		}
	}

	recentWorkouts, err := listRecentCompletedWorkouts(userID, 5)
	if err != nil {
		return DashboardSummary{}, err
	}
	summary.RecentWorkouts = recentWorkouts

	completedTotal, err := countCompletedWorkouts(userID, nil, nil)
	if err != nil {
		return DashboardSummary{}, err
	}
	weekStart := startOfCurrentWeekUTC()
	weekEnd := weekStart.AddDate(0, 0, 7)
	completedThisWeek, err := countCompletedWorkouts(userID, &weekStart, &weekEnd)
	if err != nil {
		return DashboardSummary{}, err
	}

	lastWorkoutAt, err := getLastWorkoutAt(userID)
	if err != nil {
		return DashboardSummary{}, err
	}

	plannedThisWeek := 0
	if summary.CurrentPlan != nil {
		plannedThisWeek = len(summary.CurrentPlan.Schedule)
	}

	summary.QuickStats = DashboardQuickStats{
		CompletedWorkoutsTotal:    completedTotal,
		CompletedWorkoutsThisWeek: completedThisWeek,
		PlannedWorkoutsThisWeek:   plannedThisWeek,
		LastWorkoutAt:             lastWorkoutAt,
	}

	return summary, nil
}

func GetDashboardStats(userID int64) (DashboardStatsResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return DashboardStatsResult{}, ErrUserNotFound
		}
		return DashboardStatsResult{}, err
	}
	if !user.IsActive {
		return DashboardStatsResult{}, ErrUserInactive
	}

	totalCompleted, err := countCompletedWorkouts(userID, nil, nil)
	if err != nil {
		return DashboardStatsResult{}, err
	}

	weekStart := startOfCurrentWeekUTC()
	weekEnd := weekStart.AddDate(0, 0, 7)
	weekCompleted, err := countCompletedWorkouts(userID, &weekStart, &weekEnd)
	if err != nil {
		return DashboardStatsResult{}, err
	}

	thirtyDaysAgo := startOfThirtyDaysAgoUTC()
	totalVolume, err := getCompletedWorkoutVolume(userID, &thirtyDaysAgo, nil)
	if err != nil {
		return DashboardStatsResult{}, err
	}

	streak, err := getCurrentWorkoutStreak(userID)
	if err != nil {
		return DashboardStatsResult{}, err
	}

	return DashboardStatsResult{
		TotalWorkoutsCompleted: totalCompleted,
		WorkoutsThisWeek:       weekCompleted,
		TotalVolumeLast30Days:  totalVolume,
		CurrentStreak:          streak,
	}, nil
}

func listRecentCompletedWorkouts(userID int64, limit int) ([]DashboardRecentWorkout, error) {
	if limit <= 0 {
		limit = 5
	}

	rows, err := config.DB.Query(`
		SELECT
			ws.id,
			ws.status,
			ws.started_at,
			ws.completed_at,
			ws.duration_seconds,
			ws.total_volume,
			ws.notes,
			ws.created_at,
			wpd.id,
			wpd.workout_plan_id,
			wpd.day_number,
			wpd.title,
			COALESCE(wpd.description, ''),
			wpd.created_at,
			wd.id,
			wd.code,
			wd.name,
			wd.sort_order,
			wd.created_at
		FROM workout_sessions ws
		LEFT JOIN workout_plan_days wpd ON wpd.id = ws.workout_plan_day_id
		LEFT JOIN weekdays wd ON wd.id = ws.scheduled_weekday_id
		WHERE ws.user_id = ?
		  AND LOWER(ws.status) = 'completed'
		ORDER BY COALESCE(ws.completed_at, ws.started_at) DESC, ws.id DESC
		LIMIT ?
	`, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]DashboardRecentWorkout, 0)
	for rows.Next() {
		var item DashboardRecentWorkout
		var completedAt sql.NullTime
		var durationSeconds sql.NullInt64
		var totalVolume sql.NullFloat64
		var notes sql.NullString
		var createdAt time.Time
		var planDayID sql.NullInt64
		var planDayWorkoutPlanID sql.NullInt64
		var planDayDayNumber sql.NullInt64
		var planDayTitle sql.NullString
		var planDayDescription sql.NullString
		var planDayCreatedAt sql.NullTime
		var weekdayID sql.NullInt64
		var weekdayCode sql.NullString
		var weekdayName sql.NullString
		var weekdaySortOrder sql.NullInt64
		var weekdayCreatedAt sql.NullTime

		if err := rows.Scan(
			&item.ID,
			&item.Status,
			&item.StartedAt,
			&completedAt,
			&durationSeconds,
			&totalVolume,
			&notes,
			&createdAt,
			&planDayID,
			&planDayWorkoutPlanID,
			&planDayDayNumber,
			&planDayTitle,
			&planDayDescription,
			&planDayCreatedAt,
			&weekdayID,
			&weekdayCode,
			&weekdayName,
			&weekdaySortOrder,
			&weekdayCreatedAt,
		); err != nil {
			return nil, err
		}

		if completedAt.Valid {
			value := completedAt.Time
			item.CompletedAt = &value
		}
		if durationSeconds.Valid {
			value := uint(durationSeconds.Int64)
			item.DurationSeconds = &value
		}
		if totalVolume.Valid {
			value := totalVolume.Float64
			item.TotalVolume = &value
		}
		if notes.Valid {
			item.Notes = notes.String
		}
		item.CreatedAt = createdAt
		if planDayID.Valid {
			planDay := models.WorkoutPlanDay{
				ID:            planDayID.Int64,
				WorkoutPlanID: planDayWorkoutPlanID.Int64,
				DayNumber:     uint8(planDayDayNumber.Int64),
				Title:         planDayTitle.String,
				Description:   planDayDescription.String,
			}
			if planDayCreatedAt.Valid {
				planDay.CreatedAt = planDayCreatedAt.Time
			}
			item.WorkoutPlanDay = &planDay
		}
		if weekdayID.Valid {
			weekday := models.Weekday{
				ID:        weekdayID.Int64,
				Code:      weekdayCode.String,
				Name:      weekdayName.String,
				SortOrder: uint8(weekdaySortOrder.Int64),
			}
			if weekdayCreatedAt.Valid {
				weekday.CreatedAt = weekdayCreatedAt.Time
			}
			item.ScheduledWeekday = &weekday
		}

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return items, nil
}

func countCompletedWorkouts(userID int64, start, end *time.Time) (int, error) {
	whereClauses := []string{"user_id = ?", "LOWER(status) = 'completed'"}
	args := []any{userID}

	if start != nil {
		whereClauses = append(whereClauses, "completed_at >= ?")
		args = append(args, start.UTC())
	}
	if end != nil {
		whereClauses = append(whereClauses, "completed_at < ?")
		args = append(args, end.UTC())
	}

	query := `SELECT COUNT(*) FROM workout_sessions WHERE ` + strings.Join(whereClauses, " AND ")

	var count int
	if err := config.DB.QueryRow(query, args...).Scan(&count); err != nil {
		return 0, err
	}
	return count, nil
}

func getCompletedWorkoutVolume(userID int64, start, end *time.Time) (float64, error) {
	whereClauses := []string{"user_id = ?", "LOWER(status) = 'completed'"}
	args := []any{userID}

	if start != nil {
		whereClauses = append(whereClauses, "completed_at >= ?")
		args = append(args, start.UTC())
	}
	if end != nil {
		whereClauses = append(whereClauses, "completed_at < ?")
		args = append(args, end.UTC())
	}

	query := `SELECT COALESCE(SUM(total_volume), 0) FROM workout_sessions WHERE ` + strings.Join(whereClauses, " AND ")

	var total float64
	if err := config.DB.QueryRow(query, args...).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

func getLastWorkoutAt(userID int64) (*time.Time, error) {
	var lastWorkout sql.NullTime
	if err := config.DB.QueryRow(`
		SELECT MAX(completed_at)
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'completed'
	`, userID).Scan(&lastWorkout); err != nil {
		return nil, err
	}
	if !lastWorkout.Valid {
		return nil, nil
	}
	value := lastWorkout.Time
	return &value, nil
}

func getCurrentWorkoutStreak(userID int64) (int, error) {
	rows, err := config.DB.Query(`
		SELECT DISTINCT DATE(COALESCE(completed_at, started_at)) AS workout_date
		FROM workout_sessions
		WHERE user_id = ?
		  AND LOWER(status) = 'completed'
		ORDER BY workout_date DESC
		LIMIT 90
	`, userID)
	if err != nil {
		return 0, err
	}
	defer rows.Close()

	dates := make([]time.Time, 0)
	for rows.Next() {
		var workoutDate time.Time
		if err := rows.Scan(&workoutDate); err != nil {
			return 0, err
		}
		dates = append(dates, workoutDate.UTC())
	}
	if err := rows.Err(); err != nil {
		return 0, err
	}

	if len(dates) == 0 {
		return 0, nil
	}

	streak := 1
	for i := 1; i < len(dates); i++ {
		prev := dates[i-1].AddDate(0, 0, -1)
		if !sameUTCDate(dates[i], prev) {
			break
		}
		streak++
	}

	return streak, nil
}

func startOfCurrentWeekUTC() time.Time {
	now := time.Now().UTC()
	offset := int(now.Weekday()) - int(time.Monday)
	if offset < 0 {
		offset = 6
	}
	start := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	return start.AddDate(0, 0, -offset)
}

func startOfThirtyDaysAgoUTC() time.Time {
	return time.Now().UTC().AddDate(0, 0, -30)
}

func sameUTCDate(a, b time.Time) bool {
	ay, am, ad := a.UTC().Date()
	by, bm, bd := b.UTC().Date()
	return ay == by && am == bm && ad == bd
}
