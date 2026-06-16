package models

import (
	"errors"
	"strings"
	"time"
)

type AppSetting struct {
	ID           int64     `json:"id"`
	SettingKey   string    `json:"setting_key"`
	SettingValue string    `json:"setting_value"`
	UpdatedAt    time.Time `json:"updated_at"`
}

func (a *AppSetting) Validate() error {
	if strings.TrimSpace(a.SettingKey) == "" {
		return errors.New("setting key is required")
	}

	if strings.TrimSpace(a.SettingValue) == "" {
		return errors.New("setting value is required")
	}

	return nil
}
