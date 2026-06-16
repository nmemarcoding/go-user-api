package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

type UpdateWorkoutPlanRequest struct {
	Name              string `json:"name"`
	Slug              string `json:"slug"`
	CategoryID        int64  `json:"category_id"`
	DaysPerWeek       int    `json:"days_per_week"`
	Description       string `json:"description"`
	DifficultyLevelID *int64 `json:"difficulty_level_id"`
	IsActive          *bool  `json:"is_active"`
}

type PatchWorkoutPlanRequest struct {
	Name              *string `json:"name"`
	Slug              *string `json:"slug"`
	CategoryID        *int64  `json:"category_id"`
	DaysPerWeek       *int    `json:"days_per_week"`
	Description       *string `json:"description"`
	DifficultyLevelID *int64  `json:"difficulty_level_id"`
	IsActive          *bool   `json:"is_active"`
}

func UpdateWorkoutPlanHandler(w http.ResponseWriter, r *http.Request) {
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

	var req UpdateWorkoutPlanRequest
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validateUpdateWorkoutPlanRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	plan, err := services.UpdateWorkoutPlan(services.UpdateWorkoutPlanInput{
		ActorUserID:       userID,
		PlanID:            planID,
		Name:              strings.TrimSpace(req.Name),
		Slug:              strings.TrimSpace(req.Slug),
		CategoryID:        req.CategoryID,
		DaysPerWeek:       uint8(req.DaysPerWeek),
		Description:       req.Description,
		DifficultyLevelID: req.DifficultyLevelID,
		IsActive:          *req.IsActive,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrPlanCategoryNotFound):
			writeValidationError(w, map[string][]string{
				"category_id": {"The category id is invalid"},
			})
		case errors.Is(err, services.ErrWorkoutPlanSlugAlreadyExists):
			writeValidationError(w, map[string][]string{
				"slug": {"The slug has already been taken"},
			})
		case errors.Is(err, services.ErrDifficultyLevelNotFound):
			writeValidationError(w, map[string][]string{
				"difficulty_level_id": {"The difficulty level id is invalid"},
			})
		case errors.Is(err, services.ErrWorkoutPlanDaysPerWeekConflict):
			writeValidationError(w, map[string][]string{
				"days_per_week": {err.Error()},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan updated successfully", map[string]any{
		"plan": plan,
	})
}

func PatchWorkoutPlanHandler(w http.ResponseWriter, r *http.Request) {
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

	var req PatchWorkoutPlanRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validatePatchWorkoutPlanRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	plan, err := services.PatchWorkoutPlan(services.PatchWorkoutPlanInput{
		ActorUserID:       userID,
		PlanID:            planID,
		Name:              req.Name,
		Slug:              req.Slug,
		CategoryID:        req.CategoryID,
		DaysPerWeek:       req.DaysPerWeek,
		Description:       req.Description,
		DifficultyLevelID: req.DifficultyLevelID,
		IsActive:          req.IsActive,
	})
	if err != nil {
		switch {
		case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case errors.Is(err, services.ErrWorkoutPlanNotFound):
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case errors.Is(err, services.ErrPlanCategoryNotFound):
			writeValidationError(w, map[string][]string{
				"category_id": {"The category id is invalid"},
			})
		case errors.Is(err, services.ErrWorkoutPlanSlugAlreadyExists):
			writeValidationError(w, map[string][]string{
				"slug": {"The slug has already been taken"},
			})
		case errors.Is(err, services.ErrDifficultyLevelNotFound):
			writeValidationError(w, map[string][]string{
				"difficulty_level_id": {"The difficulty level id is invalid"},
			})
		case errors.Is(err, services.ErrWorkoutPlanDaysPerWeekConflict):
			writeValidationError(w, map[string][]string{
				"days_per_week": {err.Error()},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan updated successfully", map[string]any{
		"plan": plan,
	})
}

func DeleteWorkoutPlanHandler(w http.ResponseWriter, r *http.Request) {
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

	plan, err := services.DeleteWorkoutPlan(services.DeleteWorkoutPlanInput{
		ActorUserID: userID,
		PlanID:      planID,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan deleted successfully", map[string]any{
		"plan": plan,
	})
}

func validateUpdateWorkoutPlanRequest(req UpdateWorkoutPlanRequest) map[string][]string {
	errors := map[string][]string{}
	if strings.TrimSpace(req.Name) == "" {
		errors["name"] = []string{"The name field is required"}
	}
	if strings.TrimSpace(req.Slug) == "" {
		errors["slug"] = []string{"The slug field is required"}
	}
	if req.CategoryID <= 0 {
		errors["category_id"] = []string{"The category id field is required"}
	}
	if req.DaysPerWeek <= 0 {
		errors["days_per_week"] = []string{"The days per week field is required"}
	}
	if req.IsActive == nil {
		errors["is_active"] = []string{"The is active field is required"}
	}

	return errors
}

func validatePatchWorkoutPlanRequest(req PatchWorkoutPlanRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.Name != nil {
		hasField = true
		if strings.TrimSpace(*req.Name) == "" {
			errors["name"] = []string{"The name field is required"}
		}
	}
	if req.Slug != nil {
		hasField = true
		if strings.TrimSpace(*req.Slug) == "" {
			errors["slug"] = []string{"The slug field is required"}
		}
	}
	if req.CategoryID != nil {
		hasField = true
		if *req.CategoryID <= 0 {
			errors["category_id"] = []string{"The category id must be a positive integer"}
		}
	}
	if req.DaysPerWeek != nil {
		hasField = true
		if *req.DaysPerWeek <= 0 {
			errors["days_per_week"] = []string{"The days per week must be a positive integer"}
		}
	}
	if req.Description != nil {
		hasField = true
	}
	if req.DifficultyLevelID != nil {
		hasField = true
		if *req.DifficultyLevelID <= 0 {
			errors["difficulty_level_id"] = []string{"The difficulty level id must be a positive integer"}
		}
	}
	if req.IsActive != nil {
		hasField = true
	}

	if !hasField {
		errors["plan"] = []string{"At least one field must be provided"}
	}

	return errors
}
