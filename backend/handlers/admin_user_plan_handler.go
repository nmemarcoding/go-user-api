package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetAdminUserCurrentPlan(w http.ResponseWriter, r *http.Request) {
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

	result, err := services.GetCurrentMyPlanEnrollment(userID)
	if err != nil {
		if err == services.ErrUserNotFound {
			writeSuccess(w, http.StatusOK, "User has no active plan", map[string]any{
				"enrollment": nil,
			})
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to fetch plan enrollment")
		return
	}

	writeSuccess(w, http.StatusOK, "User plan fetched successfully", map[string]any{
		"enrollment": result.Enrollment,
	})
}
