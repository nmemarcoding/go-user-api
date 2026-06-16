package handlers

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type AdminWorkoutInfo struct {
	Name             string `json:"name"`
	CompletedAt      string `json:"completed_at,omitempty"`
	DurationSeconds  uint   `json:"duration_seconds,omitempty"`
}

type AdminPlanDaySchedule struct {
	WeekdayNumber uint8  `json:"weekday_number"`
	Title         string `json:"title"`
	Weekday       string `json:"weekday"`
}

type AdminCurrentPlan struct {
	PlanName    string                  `json:"plan_name"`
	Status      string                  `json:"status"`
	DaysPerWeek int                     `json:"days_per_week"`
	Schedule    []AdminPlanDaySchedule  `json:"schedule"`
}

type AdminCompletedWorkout struct {
	ID           int64  `json:"id"`
	Name         string `json:"name"`
	DayScheduled string `json:"day_scheduled"`
	CompletedAt  string `json:"completed_at"`
	Duration     uint   `json:"duration_seconds"`
}

type AdminNextWorkout struct {
	Name        string `json:"name"`
	DayScheduled string `json:"day_scheduled"`
	DayNumber   uint8  `json:"day_number"`
}

type AdminDashboardResponse struct {
	TotalWorkoutsCompleted int                    `json:"total_workouts_completed"`
	WeekWorkoutsCompleted  int                    `json:"week_workouts_completed"`
	WeekWorkoutsScheduled  int                    `json:"week_workouts_scheduled"`
	TotalDurationSeconds   uint                   `json:"total_duration_seconds"`
	CurrentWeight          *float64               `json:"current_weight,omitempty"`
	CurrentWeightUnit      string                 `json:"current_weight_unit"`
	LastWorkout            *AdminWorkoutInfo      `json:"last_workout,omitempty"`
	UpcomingWorkouts       []AdminWorkoutInfo     `json:"upcoming_workouts,omitempty"`
	CurrentPlan            *AdminCurrentPlan      `json:"current_plan,omitempty"`
	NextWorkout            *AdminNextWorkout      `json:"next_workout,omitempty"`
	WeekCompletedWorkouts  []AdminCompletedWorkout `json:"week_completed_workouts,omitempty"`
}

func GetAdminUserDashboard(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "userId"))
	userID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || userID <= 0 {
		writeValidationError(w, map[string][]string{
			"user_id": {"The user id must be a positive integer"},
		})
		return
	}

	result, err := services.GetDashboardSummary(userID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusNotFound, "User not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch user dashboard")
		}
		return
	}

	totalDuration := uint(0)
	for _, workout := range result.RecentWorkouts {
		if workout.DurationSeconds != nil {
			totalDuration += *workout.DurationSeconds
		}
	}

	// Calculate week boundaries for filtering completed workouts
	now := time.Now().UTC()
	offset := int(now.Weekday()) - int(time.Monday)
	if offset < 0 {
		offset = 6
	}
	weekStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC).AddDate(0, 0, -offset)
	weekEnd := weekStart.AddDate(0, 0, 7)

	response := AdminDashboardResponse{
		TotalWorkoutsCompleted: result.QuickStats.CompletedWorkoutsTotal,
		WeekWorkoutsCompleted:  result.QuickStats.CompletedWorkoutsThisWeek,
		WeekWorkoutsScheduled:  result.QuickStats.PlannedWorkoutsThisWeek,
		TotalDurationSeconds:   totalDuration,
		CurrentWeight:          result.CurrentWeight,
		CurrentWeightUnit:      "lb",
		UpcomingWorkouts:       make([]AdminWorkoutInfo, 0),
		WeekCompletedWorkouts:  make([]AdminCompletedWorkout, 0),
	}

	if len(result.RecentWorkouts) > 0 && result.RecentWorkouts[0].CompletedAt != nil {
		workout := result.RecentWorkouts[0]
		name := "Last workout"
		if workout.WorkoutPlanDay != nil && workout.WorkoutPlanDay.Title != "" {
			name = workout.WorkoutPlanDay.Title
		}
		durationSeconds := uint(0)
		if workout.DurationSeconds != nil {
			durationSeconds = *workout.DurationSeconds
		}
		response.LastWorkout = &AdminWorkoutInfo{
			Name:            name,
			CompletedAt:     workout.CompletedAt.Format("2006-01-02T15:04:05Z07:00"),
			DurationSeconds: durationSeconds,
		}
	}

	if result.CurrentPlan != nil && len(result.CurrentPlan.Schedule) > 0 {
		for _, day := range result.CurrentPlan.Schedule {
			response.UpcomingWorkouts = append(response.UpcomingWorkouts, AdminWorkoutInfo{
				Name: day.PlanDay.Title,
			})
		}
	}

	// For admin, show plan data if available (from active enrollment)
	if result.CurrentPlan != nil {
		planSchedule := make([]AdminPlanDaySchedule, 0)
		for _, scheduleItem := range result.CurrentPlan.Schedule {
			planSchedule = append(planSchedule, AdminPlanDaySchedule{
				WeekdayNumber: scheduleItem.Weekday.SortOrder,
				Title:         scheduleItem.PlanDay.Title,
				Weekday:       scheduleItem.Weekday.Name,
			})
		}
		response.CurrentPlan = &AdminCurrentPlan{
			PlanName:    result.CurrentPlan.Enrollment.Plan.Name,
			Status:      result.CurrentPlan.Enrollment.Status,
			DaysPerWeek: len(result.CurrentPlan.Schedule),
			Schedule:    planSchedule,
		}
	} else {
		// If no active plan, try to fetch any plan enrollment (including inactive ones) for admin view
		allEnrollments, err := services.ListMyPlanEnrollments(userID, "")
		if err == nil && len(allEnrollments) > 0 {
			enrollment := allEnrollments[0]
			// Fetch schedule for this enrollment
			scheduleResult, schedErr := services.GetMyPlanSchedule(userID, enrollment.ID)
			if schedErr == nil {
				planSchedule := make([]AdminPlanDaySchedule, 0)
				for _, scheduleItem := range scheduleResult.Schedule {
					planSchedule = append(planSchedule, AdminPlanDaySchedule{
						WeekdayNumber: scheduleItem.Weekday.SortOrder,
						Title:         scheduleItem.PlanDay.Title,
						Weekday:       scheduleItem.Weekday.Name,
					})
				}
				response.CurrentPlan = &AdminCurrentPlan{
					PlanName:    enrollment.Plan.Name,
					Status:      enrollment.Status,
					DaysPerWeek: len(planSchedule),
					Schedule:    planSchedule,
				}
			}
		}
	}

	// Populate next workout (find next scheduled workout after today)
	if result.CurrentPlan != nil && len(result.CurrentPlan.Schedule) > 0 {
		currentWeekday := int(now.Weekday())
		// Adjust Monday to 0 (Go uses Sunday=0, we want Monday=0)
		if currentWeekday == 0 {
			currentWeekday = 7
		}
		currentWeekday--

		var nextSchedule *services.MyPlanScheduleItem
		// Find next scheduled workout in this week
		for _, schedule := range result.CurrentPlan.Schedule {
			scheduleWeekday := int(schedule.Weekday.SortOrder) - 1
			if scheduleWeekday > currentWeekday {
				nextSchedule = &schedule
				break
			}
		}

		// If no workout found this week, get the first one from next week
		if nextSchedule == nil && len(result.CurrentPlan.Schedule) > 0 {
			nextSchedule = &result.CurrentPlan.Schedule[0]
		}

		if nextSchedule != nil {
			response.NextWorkout = &AdminNextWorkout{
				Name:         nextSchedule.PlanDay.Title,
				DayScheduled: nextSchedule.Weekday.Name,
				DayNumber:    nextSchedule.PlanDay.DayNumber,
			}
		}
	}

	// Populate week completed workouts
	for _, workout := range result.RecentWorkouts {
		if workout.CompletedAt != nil {
			// Check if this workout was completed this week
			if workout.CompletedAt.After(weekStart) && workout.CompletedAt.Before(weekEnd) {
				dayName := "Unknown"
				if workout.ScheduledWeekday != nil {
					dayName = workout.ScheduledWeekday.Name
				}
				durationSeconds := uint(0)
				if workout.DurationSeconds != nil {
					durationSeconds = *workout.DurationSeconds
				}
				workoutName := "Workout"
				if workout.WorkoutPlanDay != nil && workout.WorkoutPlanDay.Title != "" {
					workoutName = workout.WorkoutPlanDay.Title
				}
				response.WeekCompletedWorkouts = append(response.WeekCompletedWorkouts, AdminCompletedWorkout{
					ID:           workout.ID,
					Name:         workoutName,
					DayScheduled: dayName,
					CompletedAt:  workout.CompletedAt.Format("2006-01-02T15:04:05Z07:00"),
					Duration:     durationSeconds,
				})
			}
		}
	}

	writeSuccess(w, http.StatusOK, "User dashboard fetched successfully", response)
}
