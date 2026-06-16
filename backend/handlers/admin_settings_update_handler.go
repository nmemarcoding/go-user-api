package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"my-go-server/middleware"
	"my-go-server/services"
)

type adminSettingUpdateRequest struct {
	SettingValue *string `json:"setting_value"`
}

func UpdateAdminSetting(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	email, _ := r.Context().Value(middleware.EmailKey).(string)
	if !services.IsAdminEmail(email) {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	settingKey := strings.TrimSpace(chi.URLParam(r, "settingKey"))
	if settingKey == "" {
		writeValidationError(w, map[string][]string{
			"setting_key": {"The setting key is required"},
		})
		return
	}

	var payload adminSettingUpdateRequest
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}
	if payload.SettingValue == nil {
		writeValidationError(w, map[string][]string{
			"setting_value": {"The setting_value field is required"},
		})
		return
	}

	setting, err := services.UpdateAppSetting(settingKey, strings.TrimSpace(*payload.SettingValue))
	if err != nil {
		switch err {
		case services.ErrAppSettingNotFound:
			writeError(w, http.StatusNotFound, "Setting not found")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to update setting")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Setting updated successfully", map[string]any{
		"setting": setting,
	})
}
