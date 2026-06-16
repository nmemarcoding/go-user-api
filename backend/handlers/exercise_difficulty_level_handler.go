package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetExerciseDifficultyLevels(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	levels, err := services.ListExerciseDifficultyLevels()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch exercise difficulty levels")
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise difficulty levels fetched successfully", map[string]any{
		"items": levels,
	})
}
