package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type updateWorkoutSessionRequest struct {
	Status      *string `json:"status"`
	StartedAt   *string `json:"started_at"`
	CompletedAt *string `json:"completed_at"`
	Notes       *string `json:"notes"`
}

func UpdateWorkoutSession(w http.ResponseWriter, r *http.Request) {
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

	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()

	var req updateWorkoutSessionRequest
	if err := dec.Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	validationErrors := make(map[string][]string)
	var startedAt *time.Time
	var completedAt *time.Time

	if req.Status != nil {
		if value := strings.TrimSpace(*req.Status); value == "" {
			validationErrors["status"] = []string{"The status field is required"}
		} else {
			req.Status = &value
		}
	}
	if req.StartedAt != nil {
		value := strings.TrimSpace(*req.StartedAt)
		parsed, parseErr := time.Parse(time.RFC3339, value)
		if value == "" || parseErr != nil {
			validationErrors["started_at"] = []string{"The started at field must be a valid RFC3339 timestamp"}
		} else {
			parsed = parsed.UTC()
			startedAt = &parsed
		}
	}
	if req.CompletedAt != nil {
		value := strings.TrimSpace(*req.CompletedAt)
		parsed, parseErr := time.Parse(time.RFC3339, value)
		if value == "" || parseErr != nil {
			validationErrors["completed_at"] = []string{"The completed at field must be a valid RFC3339 timestamp"}
		} else {
			parsed = parsed.UTC()
			completedAt = &parsed
		}
	}
	if req.Notes != nil {
		value := strings.TrimSpace(*req.Notes)
		req.Notes = &value
	}
	if req.Status == nil && req.StartedAt == nil && req.CompletedAt == nil && req.Notes == nil {
		validationErrors["body"] = []string{"At least one updatable field must be provided"}
	}
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.UpdateWorkoutSession(services.UpdateWorkoutSessionInput{
		UserID:      userID,
		WorkoutID:   workoutID,
		Status:      req.Status,
		StartedAt:   startedAt,
		CompletedAt: completedAt,
		Notes:       req.Notes,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutSessionNotFound):
			writeError(w, http.StatusNotFound, "Workout session not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout session")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session updated successfully", result)
}
