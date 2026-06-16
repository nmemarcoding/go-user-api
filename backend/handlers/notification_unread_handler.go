package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func MarkNotificationAsUnread(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "notificationId"))
	notificationID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || notificationID <= 0 {
		writeValidationError(w, map[string][]string{
			"notification_id": {"The notification id must be a positive integer"},
		})
		return
	}

	notification, err := services.MarkNotificationUnread(userID, notificationID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrNotificationNotFound:
			writeError(w, http.StatusNotFound, "Notification not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update notification")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Notification marked as unread successfully", map[string]any{
		"notification": notification,
	})
}
