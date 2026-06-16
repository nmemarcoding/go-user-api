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

type UpdateWorkoutPlanDayExerciseSetRequest struct {
	SetNumber         int      `json:"set_number"`
	TargetRepsMin     *uint16  `json:"target_reps_min"`
	TargetRepsMax     *uint16  `json:"target_reps_max"`
	TargetWeightValue *float64 `json:"target_weight_value"`
	TargetWeightUnit  *string  `json:"target_weight_unit"`
	RestSeconds       *uint    `json:"rest_seconds"`
}

func UpdateWorkoutPlanDayExerciseSet(w http.ResponseWriter, r *http.Request) {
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

	rawExerciseID := strings.TrimSpace(chi.URLParam(r, "planDayExerciseId"))
	workoutPlanDayExerciseID, err := strconv.ParseInt(rawExerciseID, 10, 64)
	if err != nil || workoutPlanDayExerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_day_exercise_id": {"The plan day exercise id must be a positive integer"},
		})
		return
	}

	rawSetID := strings.TrimSpace(chi.URLParam(r, "planSetId"))
	planSetID, err := strconv.ParseInt(rawSetID, 10, 64)
	if err != nil || planSetID <= 0 {
		writeValidationError(w, map[string][]string{
			"plan_set_id": {"The plan set id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req UpdateWorkoutPlanDayExerciseSetRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validateUpdateWorkoutPlanDayExerciseSetRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	weightUnit := ""
	if req.TargetWeightUnit != nil {
		weightUnit = strings.TrimSpace(*req.TargetWeightUnit)
	}

	set, summary, err := services.UpdateWorkoutPlanDayExerciseSet(services.UpdateWorkoutPlanDayExerciseSetInput{
		ActorUserID:              userID,
		PlanID:                   planID,
		DayID:                    dayID,
		WorkoutPlanDayExerciseID: workoutPlanDayExerciseID,
		PlanSetID:                planSetID,
		SetNumber:                uint8(req.SetNumber),
		TargetRepsMin:            req.TargetRepsMin,
		TargetRepsMax:            req.TargetRepsMax,
		TargetWeightValue:        req.TargetWeightValue,
		TargetWeightUnit:         stringPtrOrNil(weightUnit),
		RestSeconds:              req.RestSeconds,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWorkoutPlanNotFound:
			writeError(w, http.StatusNotFound, "Workout plan not found")
		case services.ErrWorkoutPlanDayNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day not found")
		case services.ErrWorkoutPlanDayExerciseNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise not found")
		case services.ErrWorkoutPlanDayExerciseSetNotFound:
			writeError(w, http.StatusNotFound, "Workout plan day exercise set not found")
		case services.ErrWorkoutPlanDayExerciseSetAlreadyExists:
			writeValidationError(w, map[string][]string{
				"set_number": {"The set number has already been taken for this plan day exercise"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update workout plan day exercise set")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Workout plan day exercise set updated successfully", map[string]any{
		"plan_day_exercise_set": set,
		"target_set_summary":    summary,
	})
}

func validateUpdateWorkoutPlanDayExerciseSetRequest(req UpdateWorkoutPlanDayExerciseSetRequest) map[string][]string {
	errors := map[string][]string{}

	if req.SetNumber <= 0 {
		errors["set_number"] = []string{"The set number field is required"}
	}
	if req.TargetRepsMin != nil && *req.TargetRepsMin == 0 {
		errors["target_reps_min"] = []string{"The target reps min must be a positive integer"}
	}
	if req.TargetRepsMax != nil && *req.TargetRepsMax == 0 {
		errors["target_reps_max"] = []string{"The target reps max must be a positive integer"}
	}
	if req.TargetRepsMin != nil && req.TargetRepsMax != nil && *req.TargetRepsMin > *req.TargetRepsMax {
		errors["target_reps_min"] = []string{"The target reps min cannot be greater than target reps max"}
	}
	if req.TargetWeightValue != nil {
		if *req.TargetWeightValue <= 0 {
			errors["target_weight_value"] = []string{"The target weight value must be a positive number"}
		}
		if req.TargetWeightUnit == nil || strings.TrimSpace(*req.TargetWeightUnit) == "" {
			errors["target_weight_unit"] = []string{"The target weight unit field is required when target weight value is present"}
		}
	}
	if req.TargetWeightUnit != nil && strings.TrimSpace(*req.TargetWeightUnit) == "" && req.TargetWeightValue == nil {
		errors["target_weight_unit"] = []string{"The target weight unit must not be empty"}
	}
	if req.RestSeconds != nil && *req.RestSeconds == 0 {
		errors["rest_seconds"] = []string{"The rest seconds must be a positive integer"}
	}

	return errors
}
