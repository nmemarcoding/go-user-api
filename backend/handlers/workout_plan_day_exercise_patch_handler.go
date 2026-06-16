package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type PatchWorkoutPlanDayExerciseRequest struct {
	ExerciseID         *int64  `json:"exercise_id"`
	OrderIndex         *int    `json:"order_index"`
	Notes              *string `json:"notes"`
	DefaultRestSeconds *uint   `json:"default_rest_seconds"`
}

func PatchWorkoutPlanDayExercise(w http.ResponseWriter, r *http.Request) {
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

	rawID := strings.TrimSpace(chi.URLParam(r, "planDayExerciseId"))
	planDayExerciseID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planDayExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_day_exercise_id": {"The plan day exercise id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req PatchWorkoutPlanDayExerciseRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validatePatchWorkoutPlanDayExerciseRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	item, err := services.PatchWorkoutPlanDayExercise(services.PatchWorkoutPlanDayExerciseInput{
		ActorUserID:              userID,
		PlanID:                   planID,
		DayID:                    dayID,
		WorkoutPlanDayExerciseID: planDayExerciseID,
		ExerciseID:               req.ExerciseID,
		OrderIndex:               req.OrderIndex,
		Notes:                    req.Notes,
		DefaultRestSeconds:       req.DefaultRestSeconds,
	})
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
		case services.ErrExerciseNotFound:
			writeValidationError(w, map[string][]string{
				"exercise_id": {"The exercise id is invalid"},
			})
		case services.ErrWorkoutPlanDayExerciseAlreadyExists:
			writeValidationError(w, map[string][]string{
				"order_index": {"The order index has already been taken for this plan day"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to patch workout plan day exercise")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercise updated successfully", map[string]any{
		"plan_day_exercise": item,
	})
}

func validatePatchWorkoutPlanDayExerciseRequest(req PatchWorkoutPlanDayExerciseRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.ExerciseID != nil {
		hasField = true
		if *req.ExerciseID <= 0 {
			errors["exercise_id"] = []string{"The exercise id must be a positive integer"}
		}
	}
	if req.OrderIndex != nil {
		hasField = true
		if *req.OrderIndex <= 0 {
			errors["order_index"] = []string{"The order index must be a positive integer"}
		}
	}
	if req.Notes != nil {
		hasField = true
	}
	if req.DefaultRestSeconds != nil {
		hasField = true
		if *req.DefaultRestSeconds == 0 {
			errors["default_rest_seconds"] = []string{"The default rest seconds must be a positive integer"}
		}
	}

	if !hasField {
		errors["workout_plan_day_exercise"] = []string{"At least one field must be provided"}
	}

	return errors
}
