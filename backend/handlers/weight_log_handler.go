package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type CreateWeightLogRequest struct {
	WeightValue float64 `json:"weight_value"`
	WeightUnit  string  `json:"weight_unit"`
	RecordedOn  string  `json:"recorded_on"`
	Note        *string `json:"note"`
}

type UpdateWeightLogRequest struct {
	WeightValue float64 `json:"weight_value"`
	WeightUnit  string  `json:"weight_unit"`
	RecordedOn  string  `json:"recorded_on"`
	Note        *string `json:"note"`
}

type PatchWeightLogRequest struct {
	WeightValue *float64 `json:"weight_value"`
	WeightUnit  *string  `json:"weight_unit"`
	RecordedOn  *string  `json:"recorded_on"`
	Note        *string  `json:"note"`
}

func CreateMyWeightLog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req CreateWeightLogRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateWeightLogRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	recordedOn, _ := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn))
	note := ""
	if req.Note != nil {
		note = strings.TrimSpace(*req.Note)
	}

	logEntry, err := services.CreateUserWeightLog(userID, req.WeightValue, strings.TrimSpace(req.WeightUnit), recordedOn, note)
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create weight log")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Weight log created successfully", map[string]any{
		"weight_log": logEntry,
	})
}

func UpdateMyWeightLog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	weightLogID, validationErrors := parseWeightLogIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	var req UpdateWeightLogRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	bodyValidationErrors := validateCreateWeightLogRequest(CreateWeightLogRequest{
		WeightValue: req.WeightValue,
		WeightUnit:  req.WeightUnit,
		RecordedOn:  req.RecordedOn,
		Note:        req.Note,
	})
	if len(bodyValidationErrors) > 0 {
		writeValidationError(w, bodyValidationErrors)
		return
	}

	recordedOn, _ := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn))
	note := ""
	if req.Note != nil {
		note = strings.TrimSpace(*req.Note)
	}

	logEntry, err := services.UpdateUserWeightLog(services.UpdateUserWeightLogInput{
		UserID:      userID,
		WeightLogID: weightLogID,
		WeightValue: req.WeightValue,
		WeightUnit:  strings.TrimSpace(req.WeightUnit),
		RecordedOn:  recordedOn,
		Note:        note,
	})
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWeightLogNotFound:
			writeError(w, http.StatusNotFound, "Weight log not found")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update weight log")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Weight log updated successfully", map[string]any{
		"weight_log": logEntry,
	})
}

func PatchMyWeightLog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	weightLogID, validationErrors := parseWeightLogIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req PatchWeightLogRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors = validatePatchWeightLogRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	input := services.PatchUserWeightLogInput{
		UserID:      userID,
		WeightLogID: weightLogID,
		Note:        req.Note,
	}

	if req.WeightValue != nil {
		input.WeightValue = req.WeightValue
	}
	if req.WeightUnit != nil {
		weightUnit := strings.TrimSpace(*req.WeightUnit)
		input.WeightUnit = &weightUnit
	}
	if req.RecordedOn != nil {
		recordedOn, _ := time.Parse("2006-01-02", strings.TrimSpace(*req.RecordedOn))
		input.RecordedOn = &recordedOn
	}

	logEntry, err := services.PatchUserWeightLog(input)
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWeightLogNotFound:
			writeError(w, http.StatusNotFound, "Weight log not found")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update weight log")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Weight log updated successfully", map[string]any{
		"weight_log": logEntry,
	})
}

func DeleteMyWeightLog(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	weightLogID, validationErrors := parseWeightLogIDParam(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	if err := services.DeleteUserWeightLog(userID, weightLogID); err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrWeightLogNotFound:
			writeError(w, http.StatusNotFound, "Weight log not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete weight log")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Weight log deleted successfully", map[string]any{})
}

func GetWeightProgressSummary(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	summary, err := services.GetUserWeightProgressSummary(userID)
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrProfileNotFound:
			writeError(w, http.StatusNotFound, "Profile not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch weight progress summary")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Weight progress summary fetched successfully", summary)
}

func GetMyWeightLogs(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	opts, validationErrors := parseWeightLogQuery(r)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListUserWeightLogs(userID, opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch weight logs")
		return
	}

	writeSuccess(w, http.StatusOK, "Weight logs fetched successfully", map[string]any{
		"items": result.Items,
		"pagination": map[string]any{
			"page":        result.Page,
			"per_page":    result.PerPage,
			"total":       result.Total,
			"total_pages": result.TotalPages,
		},
	})
}

func validateCreateWeightLogRequest(req CreateWeightLogRequest) map[string][]string {
	errors := map[string][]string{}

	if req.WeightValue <= 0 {
		errors["weight_value"] = []string{"The weight value must be a positive number"}
	}

	if strings.TrimSpace(req.WeightUnit) == "" {
		errors["weight_unit"] = []string{"The weight unit field is required"}
	}

	if strings.TrimSpace(req.RecordedOn) == "" {
		errors["recorded_on"] = []string{"The recorded on field is required"}
	} else if _, err := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn)); err != nil {
		errors["recorded_on"] = []string{"The recorded on must be a valid date"}
	}

	return errors
}

func validatePatchWeightLogRequest(req PatchWeightLogRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.WeightValue != nil {
		hasField = true
		if *req.WeightValue <= 0 {
			errors["weight_value"] = []string{"The weight value must be a positive number"}
		}
	}

	if req.WeightUnit != nil {
		hasField = true
		if strings.TrimSpace(*req.WeightUnit) == "" {
			errors["weight_unit"] = []string{"The weight unit field is required"}
		}
	}

	if req.RecordedOn != nil {
		hasField = true
		if strings.TrimSpace(*req.RecordedOn) == "" {
			errors["recorded_on"] = []string{"The recorded on field is required"}
		} else if _, err := time.Parse("2006-01-02", strings.TrimSpace(*req.RecordedOn)); err != nil {
			errors["recorded_on"] = []string{"The recorded on must be a valid date"}
		}
	}

	if req.Note != nil {
		hasField = true
	}

	if !hasField {
		errors["weight_log"] = []string{"At least one field must be provided"}
	}

	return errors
}

func parseWeightLogQuery(r *http.Request) (services.WeightLogListOptions, map[string][]string) {
	errors := map[string][]string{}
	query := r.URL.Query()

	page := 1
	if pageValue := strings.TrimSpace(query.Get("page")); pageValue != "" {
		parsed, err := strconv.Atoi(pageValue)
		if err != nil || parsed <= 0 {
			errors["page"] = []string{"The page must be a positive integer"}
		} else {
			page = parsed
		}
	}

	perPage := 20
	if perPageValue := strings.TrimSpace(query.Get("per_page")); perPageValue != "" {
		parsed, err := strconv.Atoi(perPageValue)
		if err != nil || parsed <= 0 {
			errors["per_page"] = []string{"The per page must be a positive integer"}
		} else {
			if parsed > 100 {
				parsed = 100
			}
			perPage = parsed
		}
	}

	var startDate *time.Time
	if value := strings.TrimSpace(query.Get("start_date")); value != "" {
		parsed, err := time.Parse("2006-01-02", value)
		if err != nil {
			errors["start_date"] = []string{"The start date must be a valid date"}
		} else {
			startDate = &parsed
		}
	}

	var endDate *time.Time
	if value := strings.TrimSpace(query.Get("end_date")); value != "" {
		parsed, err := time.Parse("2006-01-02", value)
		if err != nil {
			errors["end_date"] = []string{"The end date must be a valid date"}
		} else {
			endDate = &parsed
		}
	}

	sort := strings.ToLower(strings.TrimSpace(query.Get("sort")))
	if sort != "" && sort != "asc" && sort != "desc" {
		errors["sort"] = []string{"The sort must be asc or desc"}
	}

	if len(errors) > 0 {
		return services.WeightLogListOptions{}, errors
	}

	if sort == "" {
		sort = "desc"
	}

	return services.WeightLogListOptions{
		Page:      page,
		PerPage:   perPage,
		StartDate: startDate,
		EndDate:   endDate,
		Sort:      sort,
	}, nil
}

func parseWeightLogIDParam(r *http.Request) (int64, map[string][]string) {
	errors := map[string][]string{}

	rawID := strings.TrimSpace(chi.URLParam(r, "weightLogId"))
	if rawID == "" {
		errors["weight_log_id"] = []string{"The weight log id field is required"}
		return 0, errors
	}

	weightLogID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || weightLogID <= 0 {
		errors["weight_log_id"] = []string{"The weight log id must be a positive integer"}
		return 0, errors
	}

	return weightLogID, nil
}
