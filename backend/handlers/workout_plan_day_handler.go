package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

type CreateWorkoutPlanDayRequest struct {
	DayNumber   int    `json:"day_number"`
	Title       string `json:"title"`
	Description string `json:"description"`
}

type UpdateWorkoutPlanDayRequest struct {
	DayNumber   int    `json:"day_number"`
	Title       string `json:"title"`
	Description string `json:"description"`
}

type PatchWorkoutPlanDayRequest struct {
	DayNumber   *int    `json:"day_number"`
	Title       *string `json:"title"`
	Description *string `json:"description"`
}

func GetWorkoutPlanDays(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	days, err := services.ListWorkoutPlanDays(planID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan days")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan days fetched successfully", map[string]any{
		"items": days,
	})
}

func GetWorkoutPlanDaysPublic(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	days, err := services.ListWorkoutPlanDays(planID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan days")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan days fetched successfully", map[string]any{
		"items": days,
	})
}

func GetWorkoutPlanDay(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.GetWorkoutPlanDay(planID, dayID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day fetched successfully", map[string]any{
		"day": day,
	})
}

func GetWorkoutPlanDayPublic(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.GetWorkoutPlanDay(planID, dayID)
	if err != nil {
		switch err {
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch workout plan day")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day fetched successfully", map[string]any{
		"day": day,
	})
}

func CreateWorkoutPlanDay(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req CreateWorkoutPlanDayRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validateCreateWorkoutPlanDayRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.CreateWorkoutPlanDay(userID, planID, uint8(req.DayNumber), strings.TrimSpace(req.Title), req.Description)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrWorkoutPlanDayAlreadyExists):
			writeValidationError(w, map[string][]string{
				"day_number": {"The day number has already been taken for this plan"},
			})
		case errors.Is(err, services.ErrWorkoutPlanDayLimitExceeded):
			writeValidationError(w, map[string][]string{
				"day_number": {err.Error()},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create workout plan day")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Workout plan day created successfully", map[string]any{
		"day": day,
	})
}

func UpdateWorkoutPlanDay(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req UpdateWorkoutPlanDayRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validateUpdateWorkoutPlanDayRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.UpdateWorkoutPlanDay(userID, planID, dayID, uint8(req.DayNumber), strings.TrimSpace(req.Title), req.Description)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrWorkoutPlanDayNotFound):
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case errors.Is(err, services.ErrWorkoutPlanDayAlreadyExists):
			writeValidationError(w, map[string][]string{
				"day_number": {"The day number has already been taken for this plan"},
			})
		case errors.Is(err, services.ErrWorkoutPlanDayLimitExceeded):
			writeValidationError(w, map[string][]string{
				"day_number": {err.Error()},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout plan day")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day updated successfully", map[string]any{
		"day": day,
	})
}

func PatchWorkoutPlanDay(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req PatchWorkoutPlanDayRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validatePatchWorkoutPlanDayRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.PatchWorkoutPlanDay(userID, planID, dayID, req.DayNumber, req.Title, req.Description)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrWorkoutPlanDayNotFound):
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case errors.Is(err, services.ErrWorkoutPlanDayAlreadyExists):
			writeValidationError(w, map[string][]string{
				"day_number": {"The day number has already been taken for this plan"},
			})
		case errors.Is(err, services.ErrWorkoutPlanDayLimitExceeded):
			writeValidationError(w, map[string][]string{
				"day_number": {err.Error()},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout plan day")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day updated successfully", map[string]any{
		"day": day,
	})
}

func DeleteWorkoutPlanDay(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	planID, validationErrors := parseWorkoutPlanIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	dayID, validationErrors := parseWorkoutPlanDayIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	day, err := services.DeleteWorkoutPlanDay(userID, planID, dayID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		default:
			if strings.Contains(err.Error(), "active users enrolled") {
				writeError(w, http.StatusConflict, err.Error())
			} else {
				writeError(w, http.StatusInternalServerError, "Failed to delete workout plan day")
			}
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day deleted successfully", map[string]any{
		"day": day,
	})
}

func validateCreateWorkoutPlanDayRequest(req CreateWorkoutPlanDayRequest) map[string][]string {
	errors := map[string][]string{}
	if req.DayNumber <= 0 {
		errors["day_number"] = []string{"The day number field is required"}
	}
	if strings.TrimSpace(req.Title) == "" {
		errors["title"] = []string{"The title field is required"}
	}
	return errors
}

func validateUpdateWorkoutPlanDayRequest(req UpdateWorkoutPlanDayRequest) map[string][]string {
	errors := map[string][]string{}
	if req.DayNumber <= 0 {
		errors["day_number"] = []string{"The day number field is required"}
	}
	if strings.TrimSpace(req.Title) == "" {
		errors["title"] = []string{"The title field is required"}
	}
	return errors
}

func validatePatchWorkoutPlanDayRequest(req PatchWorkoutPlanDayRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.DayNumber != nil {
		hasField = true
		if *req.DayNumber <= 0 {
			errors["day_number"] = []string{"The day number must be a positive integer"}
		}
	}
	if req.Title != nil {
		hasField = true
		if strings.TrimSpace(*req.Title) == "" {
			errors["title"] = []string{"The title field is required"}
		}
	}
	if req.Description != nil {
		hasField = true
	}

	if !hasField {
		errors["day"] = []string{"At least one field must be provided"}
	}

	return errors
}

func parseWorkoutPlanDayIDParam(r *http.Request) (int64, map[string][]string) {
	rawID := strings.TrimSpace(r.PathValue("planDayId"))
	if rawID == "" {
		rawID = strings.TrimSpace(r.URL.Query().Get("planDayId"))
	}

	dayID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || dayID <= 0 {
		return 0, map[string][]string{
			"plan_day_id": {"The plan day id must be a positive integer"},
		}
	}

	return dayID, nil
}
