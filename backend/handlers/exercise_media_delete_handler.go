package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

func DeleteExerciseMedia(w http.ResponseWriter, r *http.Request) {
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

	media, err := services.DeleteExerciseMedia(services.PatchExerciseMediaInput{
		ActorUserID: userID,
		ExerciseID:  exerciseID,
		MediaID:     mediaID,
	})
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrExerciseNotFound:
			writeError(w, http.StatusNotFound, "Exercise not found")
		case services.ErrExerciseMediaNotFound:
			writeError(w, http.StatusNotFound, "Exercise media not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to delete exercise media")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Exercise media deleted successfully", map[string]any{
		"exercise_media": media,
	})
}
