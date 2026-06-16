package models

import (
	"errors"
	"strings"
	"time"
)

type UserProfile struct {
	UserID             int64      `json:"user_id"`
	FirstName          string     `json:"first_name"`
	LastName           string     `json:"last_name"`
	HeightValue        float64    `json:"height_value"`
	HeightUnit         string     `json:"height_unit"`
	CurrentWeightValue *float64   `json:"current_weight_value,omitempty"`
	CurrentWeightUnit  string     `json:"current_weight_unit"`
	GoalWeightValue    *float64   `json:"goal_weight_value,omitempty"`
	GoalWeightUnit     string     `json:"goal_weight_unit"`
	DateOfBirth        *time.Time `json:"date_of_birth,omitempty"`
	Sex                string     `json:"sex,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

func (p *UserProfile) Validate() error {
	if p.UserID <= 0 {
		return errors.New("user id is required")
	}

	if strings.TrimSpace(p.FirstName) == "" {
		return errors.New("first name is required")
	}

	if strings.TrimSpace(p.LastName) == "" {
		return errors.New("last name is required")
	}

	if p.HeightValue <= 0 {
		return errors.New("height value is required")
	}

	if strings.TrimSpace(p.HeightUnit) == "" {
		return errors.New("height unit is required")
	}

	if strings.TrimSpace(p.CurrentWeightUnit) == "" {
		p.CurrentWeightUnit = "kg"
	}

	if strings.TrimSpace(p.GoalWeightUnit) == "" {
		p.GoalWeightUnit = "kg"
	}

	return nil
}
