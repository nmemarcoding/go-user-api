package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

type ReorderWorkoutPlanDayExercisesRequest struct {
	Items []ReorderWorkoutPlanDayExerciseItemRequest `json:"items"`
	Order []int64                                    `json:"order"`
}

type ReorderWorkoutPlanDayExerciseItemRequest struct {
	ID         int64 `json:"id"`
	OrderIndex int   `json:"order_index"`
}

func ReorderWorkoutPlanDayExercises(w http.ResponseWriter, r *http.Request) {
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

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req ReorderWorkoutPlanDayExercisesRequest
	if err := decoder.Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"Expected body shape: {\"items\":[{\"id\":1,\"order_index\":1}]} or {\"order\":[1,2,3]}"},
		})
		return
	}

	items, validationErrors := normalizeReorderWorkoutPlanDayExercisesRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	reordered, err := services.ReorderWorkoutPlanDayExercises(userID, planID, dayID, items)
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
		case services.ErrWorkoutPlanDayExerciseAlreadyExists, services.ErrWorkoutPlanDayExerciseReorderMismatch:
			writeValidationError(w, map[string][]string{
				"body": {"The reorder payload must include every exercise on the plan day exactly once"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to reorder workout plan day exercises")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercises reordered successfully", map[string]any{
		"items": reordered,
	})
}

func normalizeReorderWorkoutPlanDayExercisesRequest(req ReorderWorkoutPlanDayExercisesRequest) ([]services.ReorderWorkoutPlanDayExerciseItem, map[string][]string) {
	if len(req.Items) > 0 && len(req.Order) > 0 {
		return nil, map[string][]string{
			"body": {"Provide either items or order, not both"},
		}
	}

	if len(req.Items) == 0 && len(req.Order) == 0 {
		return nil, map[string][]string{
			"body": {"Expected body shape: {\"items\":[{\"id\":1,\"order_index\":1}]} or {\"order\":[1,2,3]}"},
		}
	}

	items := make([]services.ReorderWorkoutPlanDayExerciseItem, 0, maxInt(len(req.Items), len(req.Order)))
	if len(req.Order) > 0 {
		for index, id := range req.Order {
			items = append(items, services.ReorderWorkoutPlanDayExerciseItem{
				ID:         id,
				OrderIndex: index + 1,
			})
		}
	} else {
		for _, item := range req.Items {
			items = append(items, services.ReorderWorkoutPlanDayExerciseItem{
				ID:         item.ID,
				OrderIndex: item.OrderIndex,
			})
		}
	}

	validationErrors := validateReorderWorkoutPlanDayExercisesRequest(items)
	if len(validationErrors) > 0 {
		return nil, validationErrors
	}

	return items, nil
}

func validateReorderWorkoutPlanDayExercisesRequest(items []services.ReorderWorkoutPlanDayExerciseItem) map[string][]string {
	errors := map[string][]string{}
	if len(items) == 0 {
		errors["body"] = []string{"The reorder payload is required"}
		return errors
	}

	seenIDs := make(map[int64]struct{}, len(items))
	seenOrderIndexes := make(map[int]struct{}, len(items))
	for _, item := range items {
		if item.ID <= 0 {
			errors["items"] = append(errors["items"], "Each item id must be a positive integer")
		}
		if item.OrderIndex <= 0 {
			errors["items"] = append(errors["items"], "Each item order index must be a positive integer")
		}
		if _, ok := seenIDs[item.ID]; ok {
			errors["items"] = append(errors["items"], "Item ids must be unique")
		}
		seenIDs[item.ID] = struct{}{}
		if _, ok := seenOrderIndexes[item.OrderIndex]; ok {
			errors["items"] = append(errors["items"], "Order indexes must be unique")
		}
		seenOrderIndexes[item.OrderIndex] = struct{}{}
	}

	if len(errors["items"]) > 0 {
		errors["items"] = uniqueStrings(errors["items"])
	}

	return errors
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func uniqueStrings(values []string) []string {
	seen := make(map[string]struct{}, len(values))
	result := make([]string, 0, len(values))
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value == "" {
			continue
		}
		if _, ok := seen[value]; ok {
			continue
		}
		seen[value] = struct{}{}
		result = append(result, value)
	}
	return result
}
