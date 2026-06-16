package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func SkipWorkoutSessionExerciseSetRest(w http.ResponseWriter, r *http.Request) {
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

	rawSetID := strings.TrimSpace(chi.URLParam(r, "setId"))
	workoutSetID, err := strconv.ParseInt(rawSetID, 10, 64)
	if err != nil || workoutSetID <= 0 {
		writeValidationError(w, map[string][]string{
			"set_id": {"The set id must be a positive integer"},
		})
		return
	}

	result, err := services.GetWorkoutSessionExerciseSet(userID, workoutID, workoutExerciseID, workoutSetID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutSessionNotFound, services.ErrWorkoutSessionExerciseNotFound, services.ErrWorkoutSessionExerciseSetNotFound:
			writeError(w, http.StatusNotFound, "Workout session exercise set not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to skip workout session exercise set rest")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercise set rest skipped successfully", map[string]any{
		"workout_session_exercise_set": result.Set,
	})
}
