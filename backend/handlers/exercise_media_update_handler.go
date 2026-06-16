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

type UpdateExerciseMediaRequest struct {
	MediaType *string `json:"media_type"`
	URL       *string `json:"url"`
	SortOrder *int    `json:"sort_order"`
}

func PatchExerciseMedia(w http.ResponseWriter, r *http.Request) {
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

	rawExerciseID := strings.TrimSpace(chi.URLParam(r, "exerciseId"))
	exerciseID, err := strconv.ParseInt(rawExerciseID, 10, 64)
	if err != nil || exerciseID <= 0 {
		writeValidationError(w, map[string][]string{
			"exercise_id": {"The exercise id must be a positive integer"},
		})
		return
	}

	rawMediaID := strings.TrimSpace(chi.URLParam(r, "mediaId"))
	mediaID, err := strconv.ParseInt(rawMediaID, 10, 64)
	if err != nil || mediaID <= 0 {
		writeValidationError(w, map[string][]string{
			"media_id": {"The media id must be a positive integer"},
		})
		return
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var req UpdateExerciseMediaRequest
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	validationErrors := validatePatchExerciseMediaRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	media, err := services.PatchExerciseMedia(services.PatchExerciseMediaInput{
		ActorUserID: userID,
		ExerciseID:  exerciseID,
		MediaID:     mediaID,
		MediaType:   req.MediaType,
		URL:         req.URL,
		SortOrder:   req.SortOrder,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
		case services.ErrExerciseMediaNotFound:
			writeError(w, http.StatusNotFound, "Exercise media not found")
		case services.ErrExerciseNameAlreadyExists:
			writeValidationError(w, map[string][]string{
				"name": {"The name has already been taken"},
			})
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update exercise media")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise media updated successfully", map[string]any{
		"exercise_media": media,
	})
}

func validatePatchExerciseMediaRequest(req UpdateExerciseMediaRequest) map[string][]string {
	errors := map[string][]string{}
	hasField := false

	if req.MediaType != nil {
		hasField = true
		if strings.TrimSpace(*req.MediaType) == "" {
			errors["media_type"] = []string{"The media type field is required"}
		}
	}
	if req.URL != nil {
		hasField = true
		if strings.TrimSpace(*req.URL) == "" {
			errors["url"] = []string{"The url field is required"}
		}
	}
	if req.SortOrder != nil {
		hasField = true
		if *req.SortOrder <= 0 {
			errors["sort_order"] = []string{"The sort order must be a positive integer"}
		}
	}

	if !hasField {
		errors["exercise_media"] = []string{"At least one field must be provided"}
	}

	return errors
}
