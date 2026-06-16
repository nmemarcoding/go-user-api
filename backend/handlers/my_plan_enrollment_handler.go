package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"my-go-server/middleware"
	"my-go-server/services"
)

type createMyPlanEnrollmentRequest struct {
	WorkoutPlanID int64  `json:"workout_plan_id"`
	StartedOn     string `json:"started_on"`
}

func GetMyPlanEnrollments(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	items, err := services.ListMyPlanEnrollments(userID, r.URL.Query().Get("status"))
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch my plan enrollments")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "My plan enrollments fetched successfully", map[string]any{
		"items": items,
	})
}

func CreateMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req createMyPlanEnrollmentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	errorsMap := map[string][]string{}
	if req.WorkoutPlanID <= 0 {
		errorsMap["workout_plan_id"] = []string{"The workout plan id field is required"}
	}

	startedOnRaw := strings.TrimSpace(req.StartedOn)
	if startedOnRaw == "" {
		errorsMap["started_on"] = []string{"The started on field is required"}
	}

	startedOn, parseErr := time.Parse("2006-01-02", startedOnRaw)
	if startedOnRaw != "" && parseErr != nil {
		errorsMap["started_on"] = []string{"The started on must be a valid date"}
	}

	if len(errorsMap) > 0 {
		writeValidationError(w, errorsMap)
		return
	}

	enrollment, err := services.CreateMyPlanEnrollment(services.CreateMyPlanEnrollmentInput{
		UserID:        userID,
		WorkoutPlanID: req.WorkoutPlanID,
		StartedOn:     startedOn,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrMyPlanEnrollmentAlreadyActive):
			writeError(w, http.StatusConflict, "An active plan enrollment already exists")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to enroll in plan")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Plan enrollment created successfully", map[string]any{
		"enrollment": enrollment,
	})
}
