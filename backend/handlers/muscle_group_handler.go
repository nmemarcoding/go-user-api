package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetMuscleGroups(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	groups, err := services.ListMuscleGroups()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch muscle groups")
		return
	}

	writeSuccess(w, http.StatusOK, "Muscle groups fetched successfully", map[string]any{
		"items": groups,
	})
}
