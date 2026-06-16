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

type CreateExerciseMediaRequest struct {
	MediaType string `json:"media_type"`
	URL       string `json:"url"`
	SortOrder int    `json:"sort_order"`
}

func CreateExerciseMedia(w http.ResponseWriter, r *http.Request) {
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

	var req CreateExerciseMediaRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validateCreateExerciseMediaRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	media, err := services.CreateExerciseMedia(exerciseID, req.MediaType, req.URL, req.SortOrder)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to create exercise media")
		}
		return
	}

	writeSuccess(w, http.StatusCreated, "Exercise media created successfully", map[string]any{
		"exercise_media": media,
	})
}

func validateCreateExerciseMediaRequest(req CreateExerciseMediaRequest) map[string][]string {
	errors := map[string][]string{}

	if strings.TrimSpace(req.MediaType) == "" {
		errors["media_type"] = []string{"The media type field is required"}
	}
	if strings.TrimSpace(req.URL) == "" {
		errors["url"] = []string{"The url field is required"}
	}
	if req.SortOrder <= 0 {
		errors["sort_order"] = []string{"The sort order must be a positive integer"}
	}

	return errors
}
