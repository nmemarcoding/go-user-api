package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func DeleteWorkoutPlanDayExerciseSet(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	rawExerciseID := strings.TrimSpace(chi.URLParam(r, "planDayExerciseId"))
	workoutPlanDayExerciseID, err := strconv.ParseInt(rawExerciseID, 10, 64)
	if err != nil || workoutPlanDayExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_day_exercise_id": {"The plan day exercise id must be a positive integer"},
		})
		return
	}

	rawSetID := strings.TrimSpace(chi.URLParam(r, "planSetId"))
	planSetID, err := strconv.ParseInt(rawSetID, 10, 64)
	if err != nil || planSetID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_set_id": {"The plan set id must be a positive integer"},
		})
		return
	}

	set, err := services.DeleteWorkoutPlanDayExerciseSet(userID, planID, dayID, workoutPlanDayExerciseID, planSetID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case services.ErrWorkoutPlanDayExerciseNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise not found")
		case services.ErrWorkoutPlanDayExerciseSetNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise set not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete workout plan day exercise set")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercise set deleted successfully", map[string]any{
		"plan_day_exercise_set": set,
	})
}
