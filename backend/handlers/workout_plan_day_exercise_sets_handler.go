package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"

	"github.com/go-chi/chi/v5"
)

func GetWorkoutPlanDayExerciseSets(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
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

	rawID := strings.TrimSpace(chi.URLParam(r, "planDayExerciseId"))
	planDayExerciseID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planDayExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_day_exercise_id": {"The plan day exercise id must be a positive integer"},
		})
		return
	}

	sets, summary, err := services.GetWorkoutPlanDayExerciseSets(planID, dayID, planDayExerciseID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case services.ErrWorkoutPlanDayExerciseNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day exercise sets")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercise sets fetched successfully", map[string]any{
		"items":              sets,
		"target_set_summary": summary,
	})
}

func GetWorkoutPlanDayExerciseSetsPublic(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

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

	rawID := strings.TrimSpace(chi.URLParam(r, "planDayExerciseId"))
	planDayExerciseID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planDayExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_day_exercise_id": {"The plan day exercise id must be a positive integer"},
		})
		return
	}

	sets, summary, err := services.GetWorkoutPlanDayExerciseSets(planID, dayID, planDayExerciseID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case services.ErrWorkoutPlanDayExerciseNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day exercise sets")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercise sets fetched successfully", map[string]any{
		"items":              sets,
		"target_set_summary": summary,
	})
}
