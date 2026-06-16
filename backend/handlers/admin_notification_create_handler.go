package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/models"
	"my-go-server/services"
)

func CreateAdminNotification(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var notification models.Notification
	if err := json.NewDecoder(r.Body).Decode(&notification); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if notification.UserID <= 0 || strings.TrimSpace(notification.Type) == "" || strings.TrimSpace(notification.Title) == "" || strings.TrimSpace(notification.Body) == "" {
		errors := map[string][]string{}
		if notification.UserID <= 0 {
			errors["user_id"] = append(errors["user_id"], "The user_id field is required")
		}
		if strings.TrimSpace(notification.Type) == "" {
			errors["type"] = append(errors["type"], "The type field is required")
		}
		if strings.TrimSpace(notification.Title) == "" {
			errors["title"] = append(errors["title"], "The title field is required")
		}
		if strings.TrimSpace(notification.Body) == "" {
			errors["body"] = append(errors["body"], "The body field is required")
		}
		writeValidationError(w, errors)
		return
	}

	notification.Type = strings.TrimSpace(notification.Type)
	notification.Title = strings.TrimSpace(notification.Title)
	notification.Body = strings.TrimSpace(notification.Body)

	created, err := services.CreateUserNotification(notification)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusNotFound, "User not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create notification")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Notification created successfully", map[string]any{
		"notification": created,
	})
}
