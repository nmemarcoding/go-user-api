package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetWorkoutPlanDayExercises(w http.ResponseWriter, r *http.Request) {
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

	items, err := services.ListWorkoutPlanDayExercises(planID, dayID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day exercises")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercises fetched successfully", map[string]any{
		"items": items,
	})
}

func GetWorkoutPlanDayExercisesPublic(w http.ResponseWriter, r *http.Request) {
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

	items, err := services.ListWorkoutPlanDayExercises(planID, dayID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day exercises")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercises fetched successfully", map[string]any{
		"items": items,
	})
}
