package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetAdminUserWorkoutHistory(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "userId"))
	userID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || userID <= 0 {
		writeValidationError(w, map[string][]string{
			"user_id": {"The user id must be a positive integer"},
		})
		return
	}

	// Verify user exists
	_, err = services.GetUserByID(userID)
	if err != nil {
		if err == services.ErrUserNotFound {
			writeError(w, http.StatusNotFound, "User not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to fetch user")
		return
	}

	opts := services.WorkoutHistoryListOptions{
		Page:   1,
		PerPage: 100,
	}

	result, err := services.ListWorkoutHistory(userID, opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch workout history")
		return
	}

	writeSuccess(w, http.StatusOK, "Workout history fetched successfully", map[string]any{
		"items": result.Items,
		"pagination": map[string]any{
			"page":        result.Page,
			"per_page":    result.PerPage,
			"total":       result.Total,
			"total_pages": result.TotalPages,
		},
	})
}
