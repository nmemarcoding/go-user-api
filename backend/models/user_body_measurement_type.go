package models

import (
	"errors"
	"strings"
	"time"
)

type UserBodyMeasurementType struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

func (m *UserBodyMeasurementType) Validate() error {
	if strings.TrimSpace(m.Code) == "" {
		return errors.New("code is required")
	}

	if strings.TrimSpace(m.Name) == "" {
		return errors.New("name is required")
	}

	return nil
}
