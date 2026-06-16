package handlers

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetWorkoutHistorySummary(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	opts, validationErrors := parseWorkoutHistoryQuery(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.GetWorkoutHistorySummary(userID, opts)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout history summary")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout history summary fetched successfully", result)
}

func parseWorkoutHistoryQuery(r *http.Request) (services.WorkoutHistoryListOptions, map[string][]string) {
	errors := map[string][]string{}
	opts := services.WorkoutHistoryListOptions{}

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

	if raw := strings.TrimSpace(r.URL.Query().Get("start_date")); raw != "" {
		parsed, err := time.Parse("2006-01-02", raw)
		if err != nil {
			errors["start_date"] = []string{"The start date must be in YYYY-MM-DD format"}
		} else {
			value := parsed.UTC()
			opts.StartDate = &value
		}
	}

	if raw := strings.TrimSpace(r.URL.Query().Get("end_date")); raw != "" {
		parsed, err := time.Parse("2006-01-02", raw)
		if err != nil {
			errors["end_date"] = []string{"The end date must be in YYYY-MM-DD format"}
		} else {
			value := parsed.UTC().AddDate(0, 0, 1)
			opts.EndDate = &value
		}
	}

	opts.Status = strings.TrimSpace(r.URL.Query().Get("status"))

	if len(errors) > 0 {
		return services.WorkoutHistoryListOptions{}, errors
	}

	return opts, nil
}
