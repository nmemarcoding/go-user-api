package models

import (
	"encoding/json"
	"errors"
	"strings"
	"time"
)

type AuditLog struct {
	ID         int64           `json:"id"`
	UserID     *int64          `json:"user_id,omitempty"`
	EntityType string          `json:"entity_type"`
	EntityID   int64           `json:"entity_id"`
	Action     string          `json:"action"`
	Metadata   json.RawMessage `json:"metadata_json,omitempty"`
	CreatedAt  time.Time       `json:"created_at"`
}

func (a *AuditLog) Validate() error {
	if strings.TrimSpace(a.EntityType) == "" {
		return errors.New("entity type is required")
	}

	if a.EntityID <= 0 {
		return errors.New("entity id is required")
	}

	if strings.TrimSpace(a.Action) == "" {
		return errors.New("action is required")
	}

	return nil
}
