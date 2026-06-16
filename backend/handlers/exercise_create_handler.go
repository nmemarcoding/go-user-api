package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"my-go-server/middleware"
	"my-go-server/services"
)

type CreateExerciseRequest struct {
	Name                 string `json:"name"`
	Slug                 string `json:"slug"`
	Description          string `json:"description"`
	Instructions         string `json:"instructions"`
	PrimaryMuscleGroupID int64  `json:"primary_muscle_group_id"`
	EquipmentTypeID      *int64 `json:"equipment_type_id"`
	DifficultyLevelID    *int64 `json:"difficulty_level_id"`
	IsActive             *bool  `json:"is_active"`
}

func CreateExercise(w http.ResponseWriter, r *http.Request) {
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

	var req CreateExerciseRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateExerciseRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	input := services.CreateExerciseInput{
		ActorUserID:          userID,
		Name:                 strings.TrimSpace(req.Name),
		Slug:                 strings.TrimSpace(req.Slug),
		Description:          req.Description,
		Instructions:         req.Instructions,
		PrimaryMuscleGroupID: req.PrimaryMuscleGroupID,
		EquipmentTypeID:      req.EquipmentTypeID,
		DifficultyLevelID:    req.DifficultyLevelID,
		IsActive:             *req.IsActive,
	}

	exercise, err := services.CreateExercise(input)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNameAlreadyExists:
			writeValidationError(w, map[string][]string{
				"name": {"The name has already been taken"},
			})
		case services.ErrExerciseSlugAlreadyExists:
			writeValidationError(w, map[string][]string{
				"slug": {"The slug has already been taken"},
			})
		case services.ErrMuscleGroupNotFound:
			writeValidationError(w, map[string][]string{
				"primary_muscle_group_id": {"The primary muscle group id is invalid"},
			})
		case services.ErrEquipmentTypeNotFound:
			writeValidationError(w, map[string][]string{
				"equipment_type_id": {"The equipment type id is invalid"},
			})
		case services.ErrDifficultyLevelNotFound:
			writeValidationError(w, map[string][]string{
				"difficulty_level_id": {"The difficulty level id is invalid"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create exercise")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Exercise created successfully", map[string]any{
		"exercise": exercise,
	})
}

func validateCreateExerciseRequest(req CreateExerciseRequest) map[string][]string {
	errors := map[string][]string{}

	if strings.TrimSpace(req.Name) == "" {
		errors["name"] = []string{"The name field is required"}
	}
	if strings.TrimSpace(req.Slug) == "" {
		errors["slug"] = []string{"The slug field is required"}
	}
	if req.PrimaryMuscleGroupID <= 0 {
		errors["primary_muscle_group_id"] = []string{"The primary muscle group id field is required"}
	}
	if req.IsActive == nil {
		errors["is_active"] = []string{"The is active field is required"}
	}

	return errors
}
