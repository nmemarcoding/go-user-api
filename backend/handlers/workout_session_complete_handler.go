package handlers

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func CompleteWorkoutSession(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "workoutId"))
	workoutID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || workoutID <= 0 {
		writeValidationError(w, map[string][]string{
			"workout_id": {"The workout id must be a positive integer"},
		})
		return
	}

	result, err := services.CompleteWorkoutSession(userID, workoutID)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound):
			writeError(w, http.StatusNotFound, "Workout session not found")
		case errors.Is(err, services.ErrWorkoutSessionNotInProgress):
			writeError(w, http.StatusConflict, "Workout session is not in progress")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to complete workout session")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session completed successfully", result)
}
