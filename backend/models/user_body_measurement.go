package models

import (
	"errors"
	"strings"
	"time"
)

type UserBodyMeasurement struct {
	ID                int64     `json:"id"`
	UserID            int64     `json:"user_id"`
	MeasurementTypeID int64     `json:"measurement_type_id"`
	Value             float64   `json:"value"`
	Unit              string    `json:"unit"`
	RecordedOn        time.Time `json:"recorded_on"`
	CreatedAt         time.Time `json:"created_at"`
}

func (m *UserBodyMeasurement) Validate() error {
	if m.UserID <= 0 {
		return errors.New("user id is required")
	}

	if m.MeasurementTypeID <= 0 {
		return errors.New("measurement type id is required")
	}

	if m.Value <= 0 {
		return errors.New("value is required")
	}

	if strings.TrimSpace(m.Unit) == "" {
		return errors.New("unit is required")
	}

	if m.RecordedOn.IsZero() {
		return errors.New("recorded on is required")
	}

	return nil
}
