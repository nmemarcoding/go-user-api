package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type adminUserStatusRequest struct {
	IsActive *bool `json:"is_active"`
}

func UpdateAdminUserStatus(w http.ResponseWriter, r *http.Request) {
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

	var payload adminUserStatusRequest
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}
	if payload.IsActive == nil {
		writeValidationError(w, map[string][]string{
			"is_active": {"The is_active field is required"},
		})
		return
	}

	user, err := services.UpdateUserStatus(userID, *payload.IsActive)
	if err != nil {
		switch err {
		case services.ErrUserNotFound:
			writeError(w, http.StatusNotFound, "User not found")
		case services.ErrUserInactive:
			writeError(w, http.StatusConflict, "User status cannot be updated")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update user status")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "User status updated successfully", map[string]any{
		"user": user,
	})
}
