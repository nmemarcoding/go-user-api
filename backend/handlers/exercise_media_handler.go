package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func GetExerciseMedia(w http.ResponseWriter, r *http.Request) {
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

	media, err := services.ListExerciseMediaByExerciseID(exerciseID)
	if err != nil {
		switch err {
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch exercise media")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise media fetched successfully", map[string]any{
		"items": media,
	})
}
