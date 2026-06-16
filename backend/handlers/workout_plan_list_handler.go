package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetWorkoutPlans(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	opts, validationErrors := services.ParseWorkoutPlanListOptions(r.URL.Query())
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListWorkoutPlans(opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch workout plans")
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plans fetched successfully", map[string]any{
		"items": result.Items,
		"pagination": map[string]any{
			"page":        result.Page,
			"per_page":    result.PerPage,
			"total":       result.Total,
			"total_pages": result.TotalPages,
		},
	})
}
