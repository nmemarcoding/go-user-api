package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func MarkAllNotificationsAsRead(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	updatedCount, err := services.MarkAllNotificationsRead(userID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update notifications")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "All notifications marked as read successfully", map[string]any{
		"updated_count": updatedCount,
	})
}
