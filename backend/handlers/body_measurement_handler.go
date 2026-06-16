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

type CreateBodyMeasurementRequest struct {
	MeasurementTypeID int64   `json:"measurement_type_id"`
	Value             float64 `json:"value"`
	Unit              string  `json:"unit"`
	RecordedOn        string  `json:"recorded_on"`
}

type PatchBodyMeasurementRequest struct {
	MeasurementTypeID *int64   `json:"measurement_type_id"`
	Value             *float64 `json:"value"`
	Unit              *string  `json:"unit"`
	RecordedOn        *string  `json:"recorded_on"`
}

func CreateBodyMeasurement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req CreateBodyMeasurementRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateBodyMeasurementRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	recordedOn, _ := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn))

	measurement, err := services.CreateUserBodyMeasurement(
		userID,
		req.MeasurementTypeID,
		req.Value,
		strings.TrimSpace(req.Unit),
		recordedOn,
	)
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrBodyMeasurementTypeNotFound:
			writeValidationError(w, map[string][]string{
				"measurement_type_id": {"The measurement type id is invalid"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create body measurement")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Body measurement created successfully", map[string]any{
		"body_measurement": measurement,
	})
}

func UpdateBodyMeasurement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "measurementId"))
	measurementID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || measurementID <= 0 {
		writeValidationError(w, map[string][]string{
			"measurement_id": {"The measurement id must be a positive integer"},
		})
		return
	}

	var req CreateBodyMeasurementRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateBodyMeasurementRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	recordedOn, _ := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn))

	measurement, err := services.UpdateUserBodyMeasurement(services.UpdateUserBodyMeasurementInput{
		UserID:            userID,
		MeasurementID:     measurementID,
		MeasurementTypeID: req.MeasurementTypeID,
		Value:             req.Value,
		Unit:              strings.TrimSpace(req.Unit),
		RecordedOn:        recordedOn,
	})
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrBodyMeasurementTypeNotFound:
			writeValidationError(w, map[string][]string{
				"measurement_type_id": {"The measurement type id is invalid"},
			})
		case services.ErrBodyMeasurementNotFound:
			writeError(w, http.StatusNotFound, "Body measurement not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update body measurement")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement updated successfully", map[string]any{
		"body_measurement": measurement,
	})
}

func PatchBodyMeasurement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "measurementId"))
	measurementID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || measurementID <= 0 {
		writeValidationError(w, map[string][]string{
			"measurement_id": {"The measurement id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req PatchBodyMeasurementRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validatePatchBodyMeasurementRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	var recordedOn *time.Time
	if req.RecordedOn != nil {
		parsed, _ := time.Parse("2006-01-02", strings.TrimSpace(*req.RecordedOn))
		recordedOn = &parsed
	}

	measurement, err := services.PatchUserBodyMeasurement(services.PatchUserBodyMeasurementInput{
		UserID:            userID,
		MeasurementID:     measurementID,
		MeasurementTypeID: req.MeasurementTypeID,
		Value:             req.Value,
		Unit:              req.Unit,
		RecordedOn:        recordedOn,
	})
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrBodyMeasurementTypeNotFound:
			writeValidationError(w, map[string][]string{
				"measurement_type_id": {"The measurement type id is invalid"},
			})
		case services.ErrBodyMeasurementNotFound:
			writeError(w, http.StatusNotFound, "Body measurement not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update body measurement")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement updated successfully", map[string]any{
		"body_measurement": measurement,
	})
}

func GetBodyMeasurements(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	opts, validationErrors := services.ParseBodyMeasurementListOptions(r.URL.Query())
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	result, err := services.ListUserBodyMeasurements(userID, opts)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch body measurements")
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurements fetched successfully", map[string]any{
		"items": result.Items,
		"pagination": map[string]any{
			"page":        result.Page,
			"per_page":    result.PerPage,
			"total":       result.Total,
			"total_pages": result.TotalPages,
		},
	})
}

func GetBodyMeasurement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "measurementId"))
	measurementID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || measurementID <= 0 {
		writeValidationError(w, map[string][]string{
			"measurement_id": {"The measurement id must be a positive integer"},
		})
		return
	}

	measurement, err := services.GetUserBodyMeasurementByID(userID, measurementID)
	if err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrBodyMeasurementNotFound:
			writeError(w, http.StatusNotFound, "Body measurement not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch body measurement")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement fetched successfully", map[string]any{
		"body_measurement": measurement,
	})
}

func DeleteBodyMeasurement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	rawID := strings.TrimSpace(chi.URLParam(r, "measurementId"))
	measurementID, err := strconv.ParseInt(rawID, 10, 64)
	if err != nil || measurementID <= 0 {
		writeValidationError(w, map[string][]string{
			"measurement_id": {"The measurement id must be a positive integer"},
		})
		return
	}

	if err := services.DeleteUserBodyMeasurement(userID, measurementID); err != nil {
		switch err {
		case services.ErrUserInactive, services.ErrUserNotFound:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrBodyMeasurementNotFound:
			writeError(w, http.StatusNotFound, "Body measurement not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete body measurement")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Body measurement deleted successfully", map[string]any{})
}

func validateCreateBodyMeasurementRequest(req CreateBodyMeasurementRequest) map[string][]string {
	errors := map[string][]string{}

	if req.MeasurementTypeID <= 0 {
		errors["measurement_type_id"] = []string{"The measurement type id field is required"}
	}

	if req.Value <= 0 {
		errors["value"] = []string{"The value must be a positive number"}
	}

	if strings.TrimSpace(req.Unit) == "" {
		errors["unit"] = []string{"The unit field is required"}
	}

	if strings.TrimSpace(req.RecordedOn) == "" {
		errors["recorded_on"] = []string{"The recorded on field is required"}
	} else if _, err := time.Parse("2006-01-02", strings.TrimSpace(req.RecordedOn)); err != nil {
		errors["recorded_on"] = []string{"The recorded on must be a valid date"}
	}

	return errors
}

func validatePatchBodyMeasurementRequest(req PatchBodyMeasurementRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.MeasurementTypeID != nil {
		hasField = true
		if *req.MeasurementTypeID <= 0 {
			errors["measurement_type_id"] = []string{"The measurement type id must be a positive integer"}
		}
	}

	if req.Value != nil {
		hasField = true
		if *req.Value <= 0 {
			errors["value"] = []string{"The value must be a positive number"}
		}
	}

	if req.Unit != nil {
		hasField = true
		if strings.TrimSpace(*req.Unit) == "" {
			errors["unit"] = []string{"The unit field is required"}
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

	if !hasField {
		errors["body_measurement"] = []string{"At least one field must be provided"}
	}

	return errors
}
