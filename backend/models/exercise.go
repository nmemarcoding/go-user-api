package models

import (
	"errors"
	"strings"
	"time"
)

type Exercise struct {
	ID                   int64     `json:"id"`
	Name                 string    `json:"name"`
	Slug                 string    `json:"slug"`
	Description          string    `json:"description,omitempty"`
	Instructions         string    `json:"instructions,omitempty"`
	PrimaryMuscleGroupID int64     `json:"primary_muscle_group_id"`
	EquipmentTypeID      *int64    `json:"equipment_type_id,omitempty"`
	DifficultyLevelID    *int64    `json:"difficulty_level_id,omitempty"`
	IsActive             bool      `json:"is_active"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

func (e *Exercise) Validate() error {
	if strings.TrimSpace(e.Name) == "" {
		return errors.New("name is required")
	}

	if strings.TrimSpace(e.Slug) == "" {
		return errors.New("slug is required")
	}

	if e.PrimaryMuscleGroupID <= 0 {
		return errors.New("primary muscle group id is required")
	}

	return nil
}
