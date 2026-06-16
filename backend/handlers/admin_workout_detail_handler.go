package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetAdminWorkoutSession(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	rawUserID := strings.TrimSpace(chi.URLParam(r, "userId"))
	userID, err := strconv.ParseInt(rawUserID, 10, 64)
	if err != nil || userID <= 0 {
		writeValidationError(w, map[string][]string{
			"user_id": {"The user id must be a positive integer"},
		})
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

	result, err := services.GetWorkoutSession(userID, workoutID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound:
			writeError(w, http.StatusNotFound, "User not found")
		default:
			writeError(w, http.StatusNotFound, "Workout session not found")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session retrieved successfully", result)
}

func GetAdminWorkoutSessionExercises(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	rawUserID := strings.TrimSpace(chi.URLParam(r, "userId"))
	userID, err := strconv.ParseInt(rawUserID, 10, 64)
	if err != nil || userID <= 0 {
		writeValidationError(w, map[string][]string{
			"user_id": {"The user id must be a positive integer"},
		})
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

	result, err := services.GetWorkoutSessionExercises(userID, workoutID)
	if err != nil {
		writeError(w, http.StatusNotFound, "Workout exercises not found")
		return
	}

	writeSuccess(w, http.StatusOK, "Workout exercises retrieved successfully", result)
}
