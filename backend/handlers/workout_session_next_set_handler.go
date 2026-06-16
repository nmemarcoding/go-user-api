package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetNextWorkoutSessionSet(w http.ResponseWriter, r *http.Request) {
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

	result, err := services.GetNextWorkoutSessionSet(userID, workoutID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutSessionNotFound:
			writeError(w, http.StatusNotFound, "Workout session not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch next workout set")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Next workout set fetched successfully", map[string]any{
		"next_set": result.Set,
		"exercise": result.Exercise,
	})
}
