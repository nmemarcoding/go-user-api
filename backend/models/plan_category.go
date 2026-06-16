package models

import (
	"errors"
	"strings"
	"time"
)

type PlanCategory struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

func (p *PlanCategory) Validate() error {
	if strings.TrimSpace(p.Code) == "" {
		return errors.New("code is required")
	}

	if strings.TrimSpace(p.Name) == "" {
		return errors.New("name is required")
	}

	return nil
}
