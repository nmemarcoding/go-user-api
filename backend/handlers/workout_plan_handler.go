package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

type CreateWorkoutPlanRequest struct {
	Name              string `json:"name"`
	Slug              string `json:"slug"`
	CategoryID        int64  `json:"category_id"`
	DaysPerWeek       int    `json:"days_per_week"`
	Description       string `json:"description"`
	DifficultyLevelID *int64 `json:"difficulty_level_id"`
	IsActive          *bool  `json:"is_active"`
}

func CreateWorkoutPlanHandler(w http.ResponseWriter, r *http.Request) {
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

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req CreateWorkoutPlanRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateWorkoutPlanRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	plan, err := services.CreateWorkoutPlan(services.CreateWorkoutPlanInput{
		ActorUserID:       userID,
		Name:              strings.TrimSpace(req.Name),
		Slug:              strings.TrimSpace(req.Slug),
		CategoryID:        req.CategoryID,
		DaysPerWeek:       uint8(req.DaysPerWeek),
		Description:       req.Description,
		DifficultyLevelID: req.DifficultyLevelID,
		IsActive:          *req.IsActive,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrPlanCategoryNotFound:
			writeValidationError(w, map[string][]string{
				"category_id": {"The category id is invalid"},
			})
		case services.ErrWorkoutPlanSlugAlreadyExists:
			writeValidationError(w, map[string][]string{
				"slug": {"The slug has already been taken"},
			})
		case services.ErrDifficultyLevelNotFound:
			writeValidationError(w, map[string][]string{
				"difficulty_level_id": {"The difficulty level id is invalid"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create workout plan")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Workout plan created successfully", map[string]any{
		"plan": plan,
	})
}

func validateCreateWorkoutPlanRequest(req CreateWorkoutPlanRequest) map[string][]string {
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

func parseWorkoutPlanIDParam(r *http.Request) (int64, map[string][]string) {
	rawID := strings.TrimSpace(r.PathValue("planId"))
	if rawID == "" {
		rawID = strings.TrimSpace(r.URL.Query().Get("planId"))
	}

	planID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || planID <= 0 {
		return 0, map[string][]string{
			"plan_id": {"The plan id must be a positive integer"},
		}
	}

	return planID, nil
}
