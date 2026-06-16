package models

import (
	"errors"
	"strings"
	"time"
)

type UserWeightLog struct {
	ID          int64     `json:"id"`
	UserID      int64     `json:"user_id"`
	WeightValue float64   `json:"weight_value"`
	WeightUnit  string    `json:"weight_unit"`
	RecordedOn  time.Time `json:"recorded_on"`
	Note        string    `json:"note,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

func (l *UserWeightLog) Validate() error {
	if l.UserID <= 0 {
		return errors.New("user id is required")
	}

	if l.WeightValue <= 0 {
		return errors.New("weight value is required")
	}

	if strings.TrimSpace(l.WeightUnit) == "" {
		l.WeightUnit = "kg"
	}

	if l.RecordedOn.IsZero() {
		return errors.New("recorded on is required")
	}

	return nil
}
