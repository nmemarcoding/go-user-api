package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetAdminUsers(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	opts, validationErrors := parseAdminUsersQuery(r)
	if validationErrors != nil {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.GetAdminUsers(opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch users")
		return
	}

	writeSuccess(w, http.StatusOK, "Users fetched successfully", map[string]any{
		"items":       result.Items,
		"total":       result.Total,
		"page":        result.Page,
		"per_page":    result.PerPage,
		"total_pages": result.TotalPages,
	})
}

func parseAdminUsersQuery(r *http.Request) (services.AdminUserListOptions, map[string][]string) {
	errors := map[string][]string{}

	page := 1
	perPage := 20

	if raw := strings.TrimSpace(r.URL.Query().Get("page")); raw != "" {
		value, err := strconv.Atoi(raw)
		if err != nil || value <= 0 {
			errors["page"] = append(errors["page"], "The page must be a positive integer")
		} else {
			page = value
		}
	}

	if raw := strings.TrimSpace(r.URL.Query().Get("per_page")); raw != "" {
		value, err := strconv.Atoi(raw)
		if err != nil || value <= 0 {
			errors["per_page"] = append(errors["per_page"], "The per_page must be a positive integer")
		} else {
			perPage = value
		}
	}

	var isActive *bool
	if raw := strings.TrimSpace(r.URL.Query().Get("is_active")); raw != "" {
		value, err := strconv.ParseBool(raw)
		if err != nil {
			errors["is_active"] = append(errors["is_active"], "The is_active must be a boolean")
		} else {
			isActive = &value
		}
	}

	if len(errors) > 0 {
		return services.AdminUserListOptions{}, errors
	}

	return services.AdminUserListOptions{
		Search:   strings.TrimSpace(r.URL.Query().Get("search")),
		IsActive: isActive,
		Page:     page,
		PerPage:  perPage,
	}, nil
}
