package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrAppSettingNotFound = errors.New("app setting not found")

var appSettingDefaults = map[string]string{
	"allowed_weight_units":   `["kg","lb"]`,
	"allowed_height_units":   `["cm","ft_in"]`,
	"max_plan_days_per_week": "6",
}

type FrontendSettings struct {
	AllowedWeightUnits []string `json:"allowed_weight_units"`
	AllowedHeightUnits []string `json:"allowed_height_units"`
	MaxPlanDaysPerWeek int      `json:"max_plan_days_per_week"`
}

var frontendSettingsDefaults = FrontendSettings{
	AllowedWeightUnits: []string{"kg", "lb"},
	AllowedHeightUnits: []string{"cm", "ft_in"},
	MaxPlanDaysPerWeek: 6,
}

func GetFrontendSettings() (FrontendSettings, error) {
	settings := frontendSettingsDefaults

	rows, err := config.DB.Query(`
		SELECT setting_key, setting_value
		FROM app_settings
		WHERE setting_key IN ('allowed_weight_units', 'allowed_height_units', 'max_plan_days_per_week')
	`)
	if err != nil {
		return FrontendSettings{}, err
	}
	defer rows.Close()

	for rows.Next() {
		var key string
		var value string
		if err := rows.Scan(&key, &value); err != nil {
			return FrontendSettings{}, err
		}

		switch key {
		case "allowed_weight_units":
			if err := json.Unmarshal([]byte(value), &settings.AllowedWeightUnits); err != nil {
				return FrontendSettings{}, fmt.Errorf("invalid app setting allowed_weight_units: %w", err)
			}
		case "allowed_height_units":
			if err := json.Unmarshal([]byte(value), &settings.AllowedHeightUnits); err != nil {
				return FrontendSettings{}, fmt.Errorf("invalid app setting allowed_height_units: %w", err)
			}
		case "max_plan_days_per_week":
			if err := json.Unmarshal([]byte(value), &settings.MaxPlanDaysPerWeek); err != nil {
				return FrontendSettings{}, fmt.Errorf("invalid app setting max_plan_days_per_week: %w", err)
			}
		}
	}
	if err := rows.Err(); err != nil {
		return FrontendSettings{}, err
	}

	if settings.MaxPlanDaysPerWeek <= 0 {
		return FrontendSettings{}, errors.New("max_plan_days_per_week must be positive")
	}

	return settings, nil
}

func ListAppSettings() ([]models.AppSetting, error) {
	rows, err := config.DB.Query(`
		SELECT id, setting_key, setting_value, updated_at
		FROM app_settings
		ORDER BY setting_key ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	itemsByKey := make(map[string]models.AppSetting)
	for rows.Next() {
		var item models.AppSetting
		if err := rows.Scan(&item.ID, &item.SettingKey, &item.SettingValue, &item.UpdatedAt); err != nil {
			return nil, err
		}
		itemsByKey[item.SettingKey] = item
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	for key, value := range appSettingDefaults {
		if _, ok := itemsByKey[key]; !ok {
			itemsByKey[key] = models.AppSetting{
				SettingKey:   key,
				SettingValue: value,
				UpdatedAt:    time.Time{},
			}
		}
	}

	keys := make([]string, 0, len(itemsByKey))
	for key := range itemsByKey {
		keys = append(keys, key)
	}
	sort.Strings(keys)

	items := make([]models.AppSetting, 0, len(keys))
	for _, key := range keys {
		items = append(items, itemsByKey[key])
	}

	return items, nil
}

func UpdateAppSetting(settingKey, settingValue string) (models.AppSetting, error) {
	if settingValue == "" {
		return models.AppSetting{}, errors.New("setting value is required")
	}

	if _, err := config.DB.Exec(`
		INSERT INTO app_settings (setting_key, setting_value)
		VALUES (?, ?)
		ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = UTC_TIMESTAMP()
	`, settingKey, settingValue); err != nil {
		return models.AppSetting{}, err
	}

	var existing models.AppSetting
	if err := config.DB.QueryRow(`
		SELECT id, setting_key, setting_value, updated_at
		FROM app_settings
		WHERE setting_key = ?
	`, settingKey).Scan(&existing.ID, &existing.SettingKey, &existing.SettingValue, &existing.UpdatedAt); err != nil {
		return models.AppSetting{}, err
	}

	return existing, nil
}
