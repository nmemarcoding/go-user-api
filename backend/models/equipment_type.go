package models

import (
	"errors"
	"strings"
	"time"
)

type EquipmentType struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

func (e *EquipmentType) Validate() error {
	if strings.TrimSpace(e.Code) == "" {
		return errors.New("code is required")
	}

	if strings.TrimSpace(e.Name) == "" {
		return errors.New("name is required")
	}

	return nil
}
