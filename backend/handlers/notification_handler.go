package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetNotifications(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	opts, validationErrors := parseNotificationListQuery(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListUserNotifications(userID, opts)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch notifications")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Notifications fetched successfully", result)
}

func parseNotificationListQuery(r *http.Request) (services.NotificationListOptions, map[string][]string) {
	errors := map[string][]string{}
	opts := services.NotificationListOptions{}

	page := 1
	if raw := strings.TrimSpace(r.URL.Query().Get("page")); raw != "" {
		if value, err := strconv.Atoi(raw); err == nil && value > 0 {
			page = value
		} else {
			errors["page"] = []string{"The page must be a positive integer"}
		}
	}
	opts.Page = page

	perPage := 20
	if raw := strings.TrimSpace(r.URL.Query().Get("per_page")); raw != "" {
		if value, err := strconv.Atoi(raw); err == nil && value > 0 {
			if value > 100 {
				value = 100
			}
			perPage = value
		} else {
			errors["per_page"] = []string{"The per page must be a positive integer"}
		}
	}
	opts.PerPage = perPage

	if raw := strings.TrimSpace(r.URL.Query().Get("is_read")); raw != "" {
		value, err := strconv.ParseBool(raw)
		if err != nil {
			errors["is_read"] = []string{"The is_read field must be a boolean"}
		} else {
			opts.IsRead = &value
		}
	}

	if len(errors) > 0 {
		return services.NotificationListOptions{}, errors
	}

	return opts, nil
}
