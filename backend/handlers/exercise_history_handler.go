package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetExerciseHistory(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "exerciseId"))
	exerciseID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || exerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"exercise_id": {"The exercise id must be a positive integer"},
		})
		return
	}

	opts, validationErrors := parseExerciseHistoryQuery(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListExerciseHistory(userID, exerciseID, opts)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch exercise history")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise history fetched successfully", result)
}

func parseExerciseHistoryQuery(r *http.Request) (services.ExerciseHistoryListOptions, map[string][]string) {
	errors := map[string][]string{}
	opts := services.ExerciseHistoryListOptions{}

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

	if len(errors) > 0 {
		return services.ExerciseHistoryListOptions{}, errors
	}

	return opts, nil
}
