package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type patchWorkoutSessionExerciseRequest struct {
	OrderIndex *int    `json:"order_index"`
	Notes      *string `json:"notes"`
}

func PatchWorkoutSessionExercise(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawWorkoutID := strings.TrimSpace(chi.URLParam(r, "workoutId"))
	workoutID, err := strconv.ParseInt(rawWorkoutID, 10, 64)
	if err != nil || workoutID <= 0 {
		writeValidationError(w, map[string][]string{
			"workout_id": {"The workout id must be a positive integer"},
		})
		return
	}

	rawExerciseID := strings.TrimSpace(chi.URLParam(r, "workoutExerciseId"))
	workoutExerciseID, err := strconv.ParseInt(rawExerciseID, 10, 64)
	if err != nil || workoutExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"workout_exercise_id": {"The workout exercise id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req patchWorkoutSessionExerciseRequest
	if err := decoder.Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	if req.OrderIndex == nil && req.Notes == nil {
		writeValidationError(w, map[string][]string{
			"body": {"At least one field must be provided"},
		})
		return
	}

	var orderIndex *int
	if req.OrderIndex != nil {
		trimmed := *req.OrderIndex
		if trimmed <= 0 {
			writeValidationError(w, map[string][]string{
				"order_index": {"The order index must be a positive integer"},
			})
			return
		}
		orderIndex = &trimmed
	}

	existing, err := services.GetWorkoutSessionExercise(userID, workoutID, workoutExerciseID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutSessionNotFound:
			writeError(w, http.StatusNotFound, "Workout session exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout session exercise")
		}
		return
	}

	newOrderIndex := existing.Exercise.OrderIndex
	if orderIndex != nil {
		newOrderIndex = *orderIndex
	}

	result, err := services.UpdateWorkoutSessionExercise(services.UpdateWorkoutSessionExerciseInput{
		UserID:            userID,
		WorkoutID:         workoutID,
		WorkoutExerciseID: workoutExerciseID,
		ExerciseID:        existing.Exercise.ExerciseID,
		OrderIndex:        newOrderIndex,
		Notes:             req.Notes,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound), errors.Is(err, services.ErrWorkoutSessionExerciseNotFound):
			writeError(w, http.StatusNotFound, "Workout session exercise not found")
		case errors.Is(err, services.ErrWorkoutSessionNotInProgress):
			writeError(w, http.StatusConflict, "Workout session is not in progress")
		case errors.Is(err, services.ErrWorkoutSessionExerciseAlreadyExists):
			writeValidationError(w, map[string][]string{
				"order_index": {"The order index has already been taken for this workout session"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout session exercise")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercise updated successfully", map[string]any{
		"workout_session_exercise": result.Exercise,
	})
}
