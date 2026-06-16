package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"

	"github.com/go-chi/chi/v5"
)

func GetWorkoutPlan(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "planId"))
	planID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_id": {"The plan id must be a positive integer"},
		})
		return
	}

	plan, err := services.GetWorkoutPlanDetailByID(planID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan fetched successfully", map[string]any{
		"plan": plan,
	})
}

func GetWorkoutPlanPublic(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	rawID := strings.TrimSpace(chi.URLParam(r, "planId"))
	planID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_id": {"The plan id must be a positive integer"},
		})
		return
	}

	plan, err := services.GetWorkoutPlanDetailByID(planID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan fetched successfully", map[string]any{
		"plan": plan,
	})
}
