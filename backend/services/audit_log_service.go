package services

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"

	"my-go-server/config"
	"my-go-server/models"
)

type AuditLogListOptions struct {
	UserID     *int64
	EntityType string
	Action     string
	Page       int
	PerPage    int
}

type AuditLogListResult struct {
	Items      []models.AuditLog `json:"items"`
	Total      int               `json:"total"`
	Page       int               `json:"page"`
	PerPage    int               `json:"per_page"`
	TotalPages int               `json:"total_pages"`
}

func ListAuditLogs(opts AuditLogListOptions) (AuditLogListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"1 = 1"}
	args := make([]any, 0)

	if opts.UserID != nil {
		whereClauses = append(whereClauses, "user_id = ?")
		args = append(args, *opts.UserID)
	}
	if entityType := strings.TrimSpace(opts.EntityType); entityType != "" {
		whereClauses = append(whereClauses, "entity_type = ?")
		args = append(args, entityType)
	}
	if action := strings.TrimSpace(opts.Action); action != "" {
		whereClauses = append(whereClauses, "action = ?")
		args = append(args, action)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	if err := config.DB.QueryRow(fmt.Sprintf(`SELECT COUNT(*) FROM audit_logs WHERE %s`, whereSQL), args...).Scan(&total); err != nil {
		return AuditLogListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT id, user_id, entity_type, entity_id, action, metadata_json, created_at
		FROM audit_logs
		WHERE %s
		ORDER BY created_at DESC, id DESC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return AuditLogListResult{}, err
	}
	defer rows.Close()

	items := make([]models.AuditLog, 0)
	for rows.Next() {
		var item models.AuditLog
		var userID sql.NullInt64
		var metadata sql.NullString
		if err := rows.Scan(&item.ID, &userID, &item.EntityType, &item.EntityID, &item.Action, &metadata, &item.CreatedAt); err != nil {
			return AuditLogListResult{}, err
		}
		if userID.Valid {
			value := userID.Int64
			item.UserID = &value
		}
		if metadata.Valid && strings.TrimSpace(metadata.String) != "" {
			item.Metadata = json.RawMessage(metadata.String)
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return AuditLogListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return AuditLogListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}
