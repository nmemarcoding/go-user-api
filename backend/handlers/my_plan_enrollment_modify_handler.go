package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"my-go-server/middleware"
	"my-go-server/services"

	"github.com/go-chi/chi/v5"
)

type updateMyPlanEnrollmentRequest struct {
	Status    *string `json:"status"`
	StartedOn *string `json:"started_on"`
	EndedOn   *string `json:"ended_on"`
}

type patchMyPlanEnrollmentRequest struct {
	Status    *string `json:"status"`
	StartedOn *string `json:"started_on"`
	EndedOn   *string `json:"ended_on"`
}

func UpdateMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	enrollmentID, ok := parseInt64Param(w, r, "enrollmentId")
	if !ok {
		return
	}

	var req updateMyPlanEnrollmentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	errorsMap := map[string][]string{}
	status := ""
	if req.Status == nil || trimStringPtr(req.Status) == "" {
		errorsMap["status"] = []string{"The status field is required"}
	} else {
		status = trimStringPtr(req.Status)
	}

	startedOn := time.Time{}
	if req.StartedOn == nil || trimStringPtr(req.StartedOn) == "" {
		errorsMap["started_on"] = []string{"The started on field is required"}
	} else {
		parsed, err := time.Parse("2006-01-02", trimStringPtr(req.StartedOn))
		if err != nil {
			errorsMap["started_on"] = []string{"The started on must be a valid date"}
		} else {
			startedOn = parsed
		}
	}

	var endedOn *time.Time
	if req.EndedOn != nil && trimStringPtr(req.EndedOn) != "" {
		parsed, err := time.Parse("2006-01-02", trimStringPtr(req.EndedOn))
		if err != nil {
			errorsMap["ended_on"] = []string{"The ended on must be a valid date"}
		} else {
			endedOn = &parsed
		}
	}

	if len(errorsMap) > 0 {
		writeValidationError(w, errorsMap)
		return
	}

	enrollment, err := services.UpdateMyPlanEnrollment(services.UpdateMyPlanEnrollmentInput{
		UserID:       userID,
		EnrollmentID: enrollmentID,
		Status:       status,
		StartedOn:    startedOn,
		EndedOn:      endedOn,
	})
	if err != nil {
		mapMyPlanEnrollmentWriteError(w, err)
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment updated successfully", map[string]any{
		"enrollment": enrollment,
	})
}

func PatchMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	enrollmentID, ok := parseInt64Param(w, r, "enrollmentId")
	if !ok {
		return
	}

	var req patchMyPlanEnrollmentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"body": {"The request body must be valid JSON"},
		})
		return
	}

	if req.Status == nil && req.StartedOn == nil && req.EndedOn == nil {
		writeValidationError(w, map[string][]string{
			"body": {"At least one field must be provided"},
		})
		return
	}

	var status *string
	if req.Status != nil {
		trimmed := trimStringPtr(req.Status)
		status = &trimmed
		if trimmed == "" {
			writeValidationError(w, map[string][]string{
				"status": {"The status field cannot be empty"},
			})
			return
		}
	}

	var startedOn *time.Time
	if req.StartedOn != nil {
		trimmed := trimStringPtr(req.StartedOn)
		if trimmed == "" {
			writeValidationError(w, map[string][]string{
				"started_on": {"The started on field cannot be empty"},
			})
			return
		}
		parsed, err := time.Parse("2006-01-02", trimmed)
		if err != nil {
			writeValidationError(w, map[string][]string{
				"started_on": {"The started on must be a valid date"},
			})
			return
		}
		startedOn = &parsed
	}

	var endedOn *time.Time
	if req.EndedOn != nil {
		trimmed := trimStringPtr(req.EndedOn)
		if trimmed != "" {
			parsed, err := time.Parse("2006-01-02", trimmed)
			if err != nil {
				writeValidationError(w, map[string][]string{
					"ended_on": {"The ended on must be a valid date"},
				})
				return
			}
			endedOn = &parsed
		}
	}

	enrollment, err := services.PatchMyPlanEnrollment(services.PatchMyPlanEnrollmentInput{
		UserID:       userID,
		EnrollmentID: enrollmentID,
		Status:       status,
		StartedOn:    startedOn,
		EndedOn:      endedOn,
	})
	if err != nil {
		mapMyPlanEnrollmentWriteError(w, err)
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment updated successfully", map[string]any{
		"enrollment": enrollment,
	})
}

func CancelMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	enrollmentID, ok := parseInt64Param(w, r, "enrollmentId")
	if !ok {
		return
	}

	enrollment, err := services.CancelMyPlanEnrollment(userID, enrollmentID)
	if err != nil {
		mapMyPlanEnrollmentWriteError(w, err)
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment cancelled successfully", map[string]any{
		"enrollment": enrollment,
	})
}

func CompleteMyPlanEnrollment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	enrollmentID, ok := parseInt64Param(w, r, "enrollmentId")
	if !ok {
		return
	}

	enrollment, err := services.CompleteMyPlanEnrollment(userID, enrollmentID)
	if err != nil {
		mapMyPlanEnrollmentWriteError(w, err)
		return
	}

	writeSuccess(w, http.StatusOK, "Plan enrollment completed successfully", map[string]any{
		"enrollment": enrollment,
	})
}

func mapMyPlanEnrollmentWriteError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, services.ErrUserNotFound), errors.Is(err, services.ErrUserInactive):
		writeError(w, http.StatusUnauthorized, "Unauthorized")
	case errors.Is(err, services.ErrMyPlanEnrollmentNotFound):
		writeError(w, http.StatusNotFound, "Plan enrollment not found")
	case errors.Is(err, services.ErrMyPlanEnrollmentAlreadyActive):
		writeError(w, http.StatusConflict, "An active plan enrollment already exists")
	default:
		writeError(w, http.StatusInternalServerError, "Failed to update plan enrollment")
	}
}

func parseInt64Param(w http.ResponseWriter, r *http.Request, key string) (int64, bool) {
	raw := strings.TrimSpace(chi.URLParam(r, key))
	if raw == "" {
		writeValidationError(w, map[string][]string{
			key: {"The " + key + " field is required"},
		})
		return 0, false
	}

	value, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || value <= 0 {
		writeValidationError(w, map[string][]string{
			key: {"The " + key + " must be a positive integer"},
		})
		return 0, false
	}

	return value, true
}

func trimStringPtr(value *string) string {
	if value == nil {
		return ""
	}
	return strings.TrimSpace(*value)
}
