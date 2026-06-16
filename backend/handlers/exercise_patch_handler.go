package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type PatchExerciseRequest struct {
	Name                 *string `json:"name"`
	Slug                 *string `json:"slug"`
	Description          *string `json:"description"`
	Instructions         *string `json:"instructions"`
	PrimaryMuscleGroupID *int64  `json:"primary_muscle_group_id"`
	EquipmentTypeID      *int64  `json:"equipment_type_id"`
	DifficultyLevelID    *int64  `json:"difficulty_level_id"`
	IsActive             *bool   `json:"is_active"`
}

func PatchExercise(w http.ResponseWriter, r *http.Request) {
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

	rawID := strings.TrimSpace(chi.URLParam(r, "exerciseId"))
	exerciseID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || exerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"exercise_id": {"The exercise id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req PatchExerciseRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validatePatchExerciseRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	exercise, err := services.PatchExercise(services.PatchExerciseInput{
		ActorUserID:          userID,
		ExerciseID:           exerciseID,
		Name:                 req.Name,
		Slug:                 req.Slug,
		Description:          req.Description,
		Instructions:         req.Instructions,
		PrimaryMuscleGroupID: req.PrimaryMuscleGroupID,
		EquipmentTypeID:      req.EquipmentTypeID,
		DifficultyLevelID:    req.DifficultyLevelID,
		IsActive:             req.IsActive,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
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
			writeError(w, http.StatusInternalServerError, "Failed to update exercise")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise updated successfully", map[string]any{
		"exercise": exercise,
	})
}

func validatePatchExerciseRequest(req PatchExerciseRequest) map[string][]string {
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
	if req.Description != nil {
		hasField = true
	}
	if req.Instructions != nil {
		hasField = true
	}
	if req.PrimaryMuscleGroupID != nil {
		hasField = true
		if *req.PrimaryMuscleGroupID <= 0 {
			errors["primary_muscle_group_id"] = []string{"The primary muscle group id must be a positive integer"}
		}
	}
	if req.EquipmentTypeID != nil {
		hasField = true
		if *req.EquipmentTypeID <= 0 {
			errors["equipment_type_id"] = []string{"The equipment type id must be a positive integer"}
		}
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
		errors["exercise"] = []string{"At least one field must be provided"}
	}

	return errors
}
