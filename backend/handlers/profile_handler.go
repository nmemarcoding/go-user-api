package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"my-go-server/middleware"
	"my-go-server/models"
	"my-go-server/services"
)

type CreateProfileRequest struct {
	FirstName          string   `json:"first_name"`
	LastName           string   `json:"last_name"`
	HeightValue        *float64 `json:"height_value"`
	HeightUnit         string   `json:"height_unit"`
	CurrentWeightValue *float64 `json:"current_weight_value"`
	CurrentWeightUnit  *string  `json:"current_weight_unit"`
	GoalWeightValue    *float64 `json:"goal_weight_value"`
	GoalWeightUnit     *string  `json:"goal_weight_unit"`
	DateOfBirth        *string  `json:"date_of_birth"`
	Sex                *string  `json:"sex"`
}

var allowedSexValues = map[string]struct{}{
	"male":              {},
	"female":            {},
	"other":             {},
	"prefer_not_to_say": {},
}

var allowedHeightUnits = map[string]struct{}{
	"in":    {},
	"cm":    {},
	"ft_in": {},
}

var allowedWeightUnits = map[string]struct{}{
	"lb": {},
	"kg": {},
}

var allowedProfileFields = map[string]struct{}{
	"first_name":           {},
	"last_name":            {},
	"height_value":         {},
	"height_unit":          {},
	"current_weight_value": {},
	"current_weight_unit":  {},
	"goal_weight_value":    {},
	"goal_weight_unit":     {},
	"date_of_birth":        {},
	"sex":                  {},
}

func GetMyProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	profile, err := services.GetCurrentUserProfile(userID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch profile")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Profile fetched successfully", map[string]any{
		"profile": profileResponse(profile),
	})
}

func CreateMyProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req CreateProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	input, validationErrors := validateCreateProfileRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	input.UserID = userID

	profile, err := services.CreateCurrentUserProfile(input)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrProfileAlreadyExists:
			writeError(w, http.StatusConflict, "Profile already exists")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create profile")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Profile created successfully", map[string]any{
		"profile": profileResponse(profile),
	})
}

func UpdateMyProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var raw map[string]json.RawMessage
	if err := json.NewDecoder(r.Body).Decode(&raw); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	var req CreateProfileRequest
	payload, err := json.Marshal(raw)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if err := json.Unmarshal(payload, &req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	input, validationErrors := validateUpdateProfileRequest(raw, req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	input.UserID = userID

	profile, err := services.UpdateCurrentUserProfile(input)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update profile")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Profile updated successfully", map[string]any{
		"profile": profileResponse(profile),
	})
}

func PatchMyProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var raw map[string]json.RawMessage
	if err := json.NewDecoder(r.Body).Decode(&raw); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	var req CreateProfileRequest
	payload, err := json.Marshal(raw)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if err := json.Unmarshal(payload, &req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	input, validationErrors := validatePatchProfileRequest(raw, req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	input.UserID = userID

	profile, err := services.PatchCurrentUserProfile(input)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update profile")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Profile updated successfully", map[string]any{
		"profile": profileResponse(profile),
	})
}

func DeleteMyAccount(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if err := services.DeactivateUserAccount(userID); err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete account")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Account deleted successfully", map[string]any{})
}

func validateCreateProfileRequest(req CreateProfileRequest) (services.CreateProfileInput, map[string][]string) {
	input := services.CreateProfileInput{}
	errors := map[string][]string{}

	firstName := strings.TrimSpace(req.FirstName)
	lastName := strings.TrimSpace(req.LastName)
	heightUnit := strings.TrimSpace(req.HeightUnit)

	if firstName == "" {
		errors["first_name"] = []string{"The first name field is required"}
	} else if len(firstName) > 100 {
		errors["first_name"] = []string{"The first name may not be greater than 100 characters"}
	}

	if lastName == "" {
		errors["last_name"] = []string{"The last name field is required"}
	} else if len(lastName) > 100 {
		errors["last_name"] = []string{"The last name may not be greater than 100 characters"}
	}

	if req.HeightValue == nil {
		errors["height_value"] = []string{"The height value field is required"}
	} else if *req.HeightValue <= 0 {
		errors["height_value"] = []string{"The height value must be a positive number"}
	} else if heightUnit == "in" && (*req.HeightValue < 36 || *req.HeightValue > 108) {
		errors["height_value"] = []string{"The height value must be between 36 and 108 inches"}
	} else if heightUnit == "cm" && (*req.HeightValue < 91 || *req.HeightValue > 274) {
		errors["height_value"] = []string{"The height value must be between 91 and 274 centimeters"}
	}

	if heightUnit == "" {
		errors["height_unit"] = []string{"The height unit field is required"}
	} else if _, ok := allowedHeightUnits[heightUnit]; !ok {
		errors["height_unit"] = []string{"The height unit must be in, cm, or ft_in"}
	}

	if req.CurrentWeightValue != nil {
		if *req.CurrentWeightValue <= 0 {
			errors["current_weight_value"] = []string{"The current weight value must be a positive number"}
		} else if *req.CurrentWeightValue < 30 || *req.CurrentWeightValue > 1400 {
			errors["current_weight_value"] = []string{"The current weight value must be between 30 and 1400"}
		}

		if req.CurrentWeightUnit == nil || strings.TrimSpace(*req.CurrentWeightUnit) == "" {
			errors["current_weight_unit"] = []string{"The current weight unit field is required when current weight value is present"}
		} else if _, ok := allowedWeightUnits[strings.TrimSpace(*req.CurrentWeightUnit)]; !ok {
			errors["current_weight_unit"] = []string{"The current weight unit must be kg or lb"}
		}
	} else if req.CurrentWeightUnit != nil && strings.TrimSpace(*req.CurrentWeightUnit) != "" {
		errors["current_weight_unit"] = []string{"The current weight unit field is not allowed without current weight value"}
	}

	if req.GoalWeightValue != nil {
		if *req.GoalWeightValue <= 0 {
			errors["goal_weight_value"] = []string{"The goal weight value must be a positive number"}
		} else if *req.GoalWeightValue < 30 || *req.GoalWeightValue > 1400 {
			errors["goal_weight_value"] = []string{"The goal weight value must be between 30 and 1400"}
		}

		if req.GoalWeightUnit == nil || strings.TrimSpace(*req.GoalWeightUnit) == "" {
			errors["goal_weight_unit"] = []string{"The goal weight unit field is required when goal weight value is present"}
		} else if _, ok := allowedWeightUnits[strings.TrimSpace(*req.GoalWeightUnit)]; !ok {
			errors["goal_weight_unit"] = []string{"The goal weight unit must be kg or lb"}
		}
	} else if req.GoalWeightUnit != nil && strings.TrimSpace(*req.GoalWeightUnit) != "" {
		errors["goal_weight_unit"] = []string{"The goal weight unit field is not allowed without goal weight value"}
	}

	if req.DateOfBirth != nil && strings.TrimSpace(*req.DateOfBirth) != "" {
		parsedDOB, err := time.Parse("2006-01-02", strings.TrimSpace(*req.DateOfBirth))
		if err != nil {
			errors["date_of_birth"] = []string{"The date of birth must be a valid date"}
		} else if parsedDOB.After(time.Now()) {
			errors["date_of_birth"] = []string{"The date of birth cannot be in the future"}
		} else {
			input.DateOfBirth = &parsedDOB
		}
	}

	if req.Sex != nil && strings.TrimSpace(*req.Sex) != "" {
		sex := strings.TrimSpace(*req.Sex)
		if _, ok := allowedSexValues[sex]; !ok {
			errors["sex"] = []string{"The sex field must be one of: male, female, other, prefer_not_to_say"}
		} else {
			input.Sex = &sex
		}
	}

	if len(errors) > 0 {
		return services.CreateProfileInput{}, errors
	}

	input.FirstName = firstName
	input.LastName = lastName
	input.HeightValue = *req.HeightValue
	input.HeightUnit = heightUnit
	input.CurrentWeightValue = req.CurrentWeightValue
	input.CurrentWeightUnit = req.CurrentWeightUnit
	input.GoalWeightValue = req.GoalWeightValue
	input.GoalWeightUnit = req.GoalWeightUnit

	return input, errors
}

func validateUpdateProfileRequest(raw map[string]json.RawMessage, req CreateProfileRequest) (services.UpdateProfileInput, map[string][]string) {
	errors := map[string][]string{}
	requiredFields := []string{
		"first_name",
		"last_name",
		"height_value",
		"height_unit",
		"current_weight_value",
		"current_weight_unit",
		"goal_weight_value",
		"goal_weight_unit",
		"date_of_birth",
		"sex",
	}

	for _, field := range requiredFields {
		if _, ok := raw[field]; !ok {
			errors[field] = []string{"The " + strings.ReplaceAll(field, "_", " ") + " field is required"}
		}
	}

	firstName := strings.TrimSpace(req.FirstName)
	lastName := strings.TrimSpace(req.LastName)
	heightUnit := strings.TrimSpace(req.HeightUnit)

	if firstName == "" {
		errors["first_name"] = []string{"The first name field is required"}
	} else if len(firstName) > 100 {
		errors["first_name"] = []string{"The first name may not be greater than 100 characters"}
	}

	if lastName == "" {
		errors["last_name"] = []string{"The last name field is required"}
	} else if len(lastName) > 100 {
		errors["last_name"] = []string{"The last name may not be greater than 100 characters"}
	}

	if req.HeightValue == nil {
		errors["height_value"] = []string{"The height value field is required"}
	} else if *req.HeightValue <= 0 {
		errors["height_value"] = []string{"The height value must be a positive number"}
	} else if heightUnit == "in" && (*req.HeightValue < 36 || *req.HeightValue > 108) {
		errors["height_value"] = []string{"The height value must be between 36 and 108 inches"}
	} else if heightUnit == "cm" && (*req.HeightValue < 91 || *req.HeightValue > 274) {
		errors["height_value"] = []string{"The height value must be between 91 and 274 centimeters"}
	}

	if heightUnit == "" {
		errors["height_unit"] = []string{"The height unit field is required"}
	} else if _, ok := allowedHeightUnits[heightUnit]; !ok {
		errors["height_unit"] = []string{"The height unit must be in, cm, or ft_in"}
	}

	if req.CurrentWeightValue == nil {
		errors["current_weight_value"] = []string{"The current weight value field is required"}
	} else if *req.CurrentWeightValue <= 0 {
		errors["current_weight_value"] = []string{"The current weight value must be a positive number"}
	} else if *req.CurrentWeightValue < 30 || *req.CurrentWeightValue > 1400 {
		errors["current_weight_value"] = []string{"The current weight value must be between 30 and 1400"}
	}

	if req.CurrentWeightUnit == nil || strings.TrimSpace(*req.CurrentWeightUnit) == "" {
		errors["current_weight_unit"] = []string{"The current weight unit field is required"}
	} else if _, ok := allowedWeightUnits[strings.TrimSpace(*req.CurrentWeightUnit)]; !ok {
		errors["current_weight_unit"] = []string{"The current weight unit must be kg or lb"}
	}

	if req.GoalWeightValue == nil {
		errors["goal_weight_value"] = []string{"The goal weight value field is required"}
	} else if *req.GoalWeightValue <= 0 {
		errors["goal_weight_value"] = []string{"The goal weight value must be a positive number"}
	} else if *req.GoalWeightValue < 30 || *req.GoalWeightValue > 1400 {
		errors["goal_weight_value"] = []string{"The goal weight value must be between 30 and 1400"}
	}

	if req.GoalWeightUnit == nil || strings.TrimSpace(*req.GoalWeightUnit) == "" {
		errors["goal_weight_unit"] = []string{"The goal weight unit field is required"}
	} else if _, ok := allowedWeightUnits[strings.TrimSpace(*req.GoalWeightUnit)]; !ok {
		errors["goal_weight_unit"] = []string{"The goal weight unit must be kg or lb"}
	}

	var parsedDOB *time.Time
	if value, ok := raw["date_of_birth"]; ok && string(value) != "null" {
		if req.DateOfBirth == nil || strings.TrimSpace(*req.DateOfBirth) == "" {
			errors["date_of_birth"] = []string{"The date of birth must be a valid date"}
		} else {
			dob, err := time.Parse("2006-01-02", strings.TrimSpace(*req.DateOfBirth))
			if err != nil {
				errors["date_of_birth"] = []string{"The date of birth must be a valid date"}
			} else if dob.After(time.Now()) {
				errors["date_of_birth"] = []string{"The date of birth cannot be in the future"}
			} else {
				parsedDOB = &dob
			}
		}
	}

	var sex *string
	if value, ok := raw["sex"]; ok && string(value) != "null" {
		if req.Sex == nil || strings.TrimSpace(*req.Sex) == "" {
			errors["sex"] = []string{"The sex field must be one of: male, female, other, prefer_not_to_say"}
		} else {
			normalizedSex := strings.TrimSpace(*req.Sex)
			if _, ok := allowedSexValues[normalizedSex]; !ok {
				errors["sex"] = []string{"The sex field must be one of: male, female, other, prefer_not_to_say"}
			} else {
				sex = &normalizedSex
			}
		}
	}

	if len(errors) > 0 {
		return services.UpdateProfileInput{}, errors
	}

	return services.UpdateProfileInput{
		FirstName:          firstName,
		LastName:           lastName,
		HeightValue:        *req.HeightValue,
		HeightUnit:         heightUnit,
		CurrentWeightValue: *req.CurrentWeightValue,
		CurrentWeightUnit:  strings.TrimSpace(*req.CurrentWeightUnit),
		GoalWeightValue:    *req.GoalWeightValue,
		GoalWeightUnit:     strings.TrimSpace(*req.GoalWeightUnit),
		DateOfBirth:        parsedDOB,
		Sex:                sex,
	}, errors
}

func validatePatchProfileRequest(raw map[string]json.RawMessage, req CreateProfileRequest) (services.PatchProfileInput, map[string][]string) {
	input := services.PatchProfileInput{}
	errors := map[string][]string{}

	if len(raw) == 0 {
		errors["profile"] = []string{"At least one field must be provided"}
		return input, errors
	}

	for field := range raw {
		if _, ok := allowedProfileFields[field]; !ok {
			errors[field] = []string{"The " + strings.ReplaceAll(field, "_", " ") + " field is not allowed"}
		}
	}

	if value, ok := raw["first_name"]; ok {
		firstName := strings.TrimSpace(req.FirstName)
		if string(value) == "null" || firstName == "" {
			errors["first_name"] = []string{"The first name field is required"}
		} else if len(firstName) > 100 {
			errors["first_name"] = []string{"The first name may not be greater than 100 characters"}
		} else {
			input.FirstName = &firstName
		}
	}

	if value, ok := raw["last_name"]; ok {
		lastName := strings.TrimSpace(req.LastName)
		if string(value) == "null" || lastName == "" {
			errors["last_name"] = []string{"The last name field is required"}
		} else if len(lastName) > 100 {
			errors["last_name"] = []string{"The last name may not be greater than 100 characters"}
		} else {
			input.LastName = &lastName
		}
	}

	heightUnit := strings.TrimSpace(req.HeightUnit)

	if value, ok := raw["height_value"]; ok {
		if string(value) == "null" || req.HeightValue == nil {
			errors["height_value"] = []string{"The height value must be a positive number"}
		} else if *req.HeightValue <= 0 {
			errors["height_value"] = []string{"The height value must be a positive number"}
		} else if heightUnit == "in" && (*req.HeightValue < 36 || *req.HeightValue > 108) {
			errors["height_value"] = []string{"The height value must be between 36 and 108 inches"}
		} else if heightUnit == "cm" && (*req.HeightValue < 91 || *req.HeightValue > 274) {
			errors["height_value"] = []string{"The height value must be between 91 and 274 centimeters"}
		} else {
			input.HeightValue = req.HeightValue
		}
	}

	if value, ok := raw["height_unit"]; ok {
		if string(value) == "null" || heightUnit == "" {
			errors["height_unit"] = []string{"The height unit field is required"}
		} else if _, ok := allowedHeightUnits[heightUnit]; !ok {
			errors["height_unit"] = []string{"The height unit must be in, cm, or ft_in"}
		} else {
			input.HeightUnit = &heightUnit
		}
	}

	if value, ok := raw["current_weight_value"]; ok {
		if string(value) == "null" || req.CurrentWeightValue == nil {
			errors["current_weight_value"] = []string{"The current weight value must be a positive number"}
		} else if *req.CurrentWeightValue <= 0 {
			errors["current_weight_value"] = []string{"The current weight value must be a positive number"}
		} else if *req.CurrentWeightValue < 30 || *req.CurrentWeightValue > 1400 {
			errors["current_weight_value"] = []string{"The current weight value must be between 30 and 1400"}
		} else {
			input.CurrentWeightValue = req.CurrentWeightValue
		}
	}

	if value, ok := raw["current_weight_unit"]; ok {
		if string(value) == "null" || req.CurrentWeightUnit == nil || strings.TrimSpace(*req.CurrentWeightUnit) == "" {
			errors["current_weight_unit"] = []string{"The current weight unit field is required"}
		} else {
			currentWeightUnit := strings.TrimSpace(*req.CurrentWeightUnit)
			if _, ok := allowedWeightUnits[currentWeightUnit]; !ok {
				errors["current_weight_unit"] = []string{"The current weight unit must be kg or lb"}
			} else {
				input.CurrentWeightUnit = &currentWeightUnit
			}
		}
	}

	if value, ok := raw["goal_weight_value"]; ok {
		if string(value) == "null" || req.GoalWeightValue == nil {
			errors["goal_weight_value"] = []string{"The goal weight value must be a positive number"}
		} else if *req.GoalWeightValue <= 0 {
			errors["goal_weight_value"] = []string{"The goal weight value must be a positive number"}
		} else if *req.GoalWeightValue < 30 || *req.GoalWeightValue > 1400 {
			errors["goal_weight_value"] = []string{"The goal weight value must be between 30 and 1400"}
		} else {
			input.GoalWeightValue = req.GoalWeightValue
		}
	}

	if value, ok := raw["goal_weight_unit"]; ok {
		if string(value) == "null" || req.GoalWeightUnit == nil || strings.TrimSpace(*req.GoalWeightUnit) == "" {
			errors["goal_weight_unit"] = []string{"The goal weight unit field is required"}
		} else {
			goalWeightUnit := strings.TrimSpace(*req.GoalWeightUnit)
			if _, ok := allowedWeightUnits[goalWeightUnit]; !ok {
				errors["goal_weight_unit"] = []string{"The goal weight unit must be kg or lb"}
			} else {
				input.GoalWeightUnit = &goalWeightUnit
			}
		}
	}

	if value, ok := raw["date_of_birth"]; ok {
		input.DateOfBirthProvided = true
		if string(value) != "null" {
			if req.DateOfBirth == nil || strings.TrimSpace(*req.DateOfBirth) == "" {
				errors["date_of_birth"] = []string{"The date of birth must be a valid date"}
			} else {
				dob, err := time.Parse("2006-01-02", strings.TrimSpace(*req.DateOfBirth))
				if err != nil {
					errors["date_of_birth"] = []string{"The date of birth must be a valid date"}
				} else if dob.After(time.Now()) {
					errors["date_of_birth"] = []string{"The date of birth cannot be in the future"}
				} else {
					input.DateOfBirth = &dob
				}
			}
		}
	}

	if value, ok := raw["sex"]; ok {
		input.SexProvided = true
		if string(value) != "null" {
			if req.Sex == nil || strings.TrimSpace(*req.Sex) == "" {
				errors["sex"] = []string{"The sex field must be one of: male, female, other, prefer_not_to_say"}
			} else {
				sex := strings.TrimSpace(*req.Sex)
				if _, ok := allowedSexValues[sex]; !ok {
					errors["sex"] = []string{"The sex field must be one of: male, female, other, prefer_not_to_say"}
				} else {
					input.Sex = &sex
				}
			}
		}
	}

	return input, errors
}

func profileResponse(profile models.UserProfile) map[string]any {
	return map[string]any{
		"user_id":              profile.UserID,
		"first_name":           profile.FirstName,
		"last_name":            profile.LastName,
		"height_value":         profile.HeightValue,
		"height_unit":          profile.HeightUnit,
		"current_weight_value": profile.CurrentWeightValue,
		"current_weight_unit":  nilIfBlankUnit(profile.CurrentWeightValue, profile.CurrentWeightUnit),
		"goal_weight_value":    profile.GoalWeightValue,
		"goal_weight_unit":     nilIfBlankUnit(profile.GoalWeightValue, profile.GoalWeightUnit),
		"date_of_birth":        profile.DateOfBirth,
		"sex":                  nilIfEmpty(profile.Sex),
	}
}

func nilIfEmpty(value string) any {
	if value == "" {
		return nil
	}

	return value
}

func nilIfBlankUnit(value *float64, unit string) any {
	if value == nil || strings.TrimSpace(unit) == "" {
		return nil
	}

	return unit
}
