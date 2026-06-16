package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetAdminAuditLogs(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	opts, validationErrors := parseAdminAuditLogsQuery(r)
	if validationErrors != nil {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListAuditLogs(opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch audit logs")
		return
	}

	writeSuccess(w, http.StatusOK, "Audit logs fetched successfully", map[string]any{
		"items":       result.Items,
		"total":       result.Total,
		"page":        result.Page,
		"per_page":    result.PerPage,
		"total_pages": result.TotalPages,
	})
}

func parseAdminAuditLogsQuery(r *http.Request) (services.AuditLogListOptions, map[string][]string) {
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

	var userID *int64
	if raw := strings.TrimSpace(r.URL.Query().Get("user_id")); raw != "" {
		value, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || value <= 0 {
			errors["user_id"] = append(errors["user_id"], "The user_id must be a positive integer")
		} else {
			userID = &value
		}
	}

	if len(errors) > 0 {
		return services.AuditLogListOptions{}, errors
	}

	return services.AuditLogListOptions{
		UserID:     userID,
		EntityType: strings.TrimSpace(r.URL.Query().Get("entity_type")),
		Action:     strings.TrimSpace(r.URL.Query().Get("action")),
		Page:       page,
		PerPage:    perPage,
	}, nil
}
