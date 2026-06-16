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

type reorderWorkoutSessionExercisesRequest struct {
	Items []reorderWorkoutSessionExerciseItemRequest `json:"items"`
}

type reorderWorkoutSessionExerciseItemRequest struct {
	ID         int64 `json:"id"`
	OrderIndex int   `json:"order_index"`
}

func ReorderWorkoutSessionExercises(w http.ResponseWriter, r *http.Request) {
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

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req reorderWorkoutSessionExercisesRequest
	if err := decoder.Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	if len(req.Items) == 0 {
		writeValidationError(w, map[string][]string{
			"items": {"The items field is required"},
		})
		return
	}

	items := make([]services.ReorderWorkoutSessionExerciseItem, 0, len(req.Items))
	seenIDs := make(map[int64]struct{}, len(req.Items))
	seenOrderIndexes := make(map[int]struct{}, len(req.Items))
	for _, item := range req.Items {
		if item.ID <= 0 {
			writeValidationError(w, map[string][]string{
				"items": {"Each item id must be a positive integer"},
			})
			return
		}
		if item.OrderIndex <= 0 {
			writeValidationError(w, map[string][]string{
				"items": {"Each item order index must be a positive integer"},
			})
			return
		}
		if _, ok := seenIDs[item.ID]; ok {
			writeValidationError(w, map[string][]string{
				"items": {"Item ids must be unique"},
			})
			return
		}
		if _, ok := seenOrderIndexes[item.OrderIndex]; ok {
			writeValidationError(w, map[string][]string{
				"items": {"Order indexes must be unique"},
			})
			return
		}
		seenIDs[item.ID] = struct{}{}
		seenOrderIndexes[item.OrderIndex] = struct{}{}
		items = append(items, services.ReorderWorkoutSessionExerciseItem{
			ID:         item.ID,
			OrderIndex: item.OrderIndex,
		})
	}

	result, err := services.ReorderWorkoutSessionExercises(userID, workoutID, items)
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
				"items": {"The items field is invalid for this workout session"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to reorder workout session exercises")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout session exercises reordered successfully", map[string]any{
		"items": result.Items,
	})
}
