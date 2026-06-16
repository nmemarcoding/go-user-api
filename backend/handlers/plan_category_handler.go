package handlers

import (
	"net/http"

	"my-go-server/middleware"
	"my-go-server/services"
)

func GetPlanCategories(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	categories, err := services.ListPlanCategories()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch plan categories")
		return
	}

	writeSuccess(w, http.StatusOK, "Plan categories fetched successfully", map[string]any{
		"items": categories,
	})
}
