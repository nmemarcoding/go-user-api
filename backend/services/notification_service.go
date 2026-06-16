package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"my-go-server/config"
	"my-go-server/models"
)

type NotificationListOptions struct {
	IsRead  *bool
	Page    int
	PerPage int
}

type NotificationListResult struct {
	Items      []models.Notification `json:"items"`
	Total      int                   `json:"total"`
	Page       int                   `json:"page"`
	PerPage    int                   `json:"per_page"`
	TotalPages int                   `json:"total_pages"`
}

var ErrNotificationNotFound = errors.New("notification not found")

func ListUserNotifications(userID int64, opts NotificationListOptions) (NotificationListResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return NotificationListResult{}, ErrUserNotFound
		}
		return NotificationListResult{}, err
	}
	if !user.IsActive {
		return NotificationListResult{}, ErrUserInactive
	}

	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"user_id = ?"}
	args := []any{userID}
	if opts.IsRead != nil {
		whereClauses = append(whereClauses, "is_read = ?")
		args = append(args, *opts.IsRead)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	if err := config.DB.QueryRow(fmt.Sprintf(`SELECT COUNT(*) FROM notifications WHERE %s`, whereSQL), args...).Scan(&total); err != nil {
		return NotificationListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT id, user_id, type, title, body, is_read, created_at, read_at
		FROM notifications
		WHERE %s
		ORDER BY created_at DESC, id DESC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return NotificationListResult{}, err
	}
	defer rows.Close()

	items := make([]models.Notification, 0)
	for rows.Next() {
		var item models.Notification
		var readAt sql.NullTime
		if err := rows.Scan(&item.ID, &item.UserID, &item.Type, &item.Title, &item.Body, &item.IsRead, &item.CreatedAt, &readAt); err != nil {
			return NotificationListResult{}, err
		}
		if readAt.Valid {
			value := readAt.Time
			item.ReadAt = &value
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return NotificationListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return NotificationListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func GetUserNotification(userID, notificationID int64) (models.Notification, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Notification{}, ErrUserNotFound
		}
		return models.Notification{}, err
	}
	if !user.IsActive {
		return models.Notification{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT id, user_id, type, title, body, is_read, created_at, read_at
		FROM notifications
		WHERE id = ? AND user_id = ?
	`, notificationID, userID)

	var item models.Notification
	var readAt sql.NullTime
	if err := row.Scan(&item.ID, &item.UserID, &item.Type, &item.Title, &item.Body, &item.IsRead, &item.CreatedAt, &readAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Notification{}, ErrNotificationNotFound
		}
		return models.Notification{}, err
	}
	if readAt.Valid {
		value := readAt.Time
		item.ReadAt = &value
	}

	return item, nil
}

func MarkNotificationRead(userID, notificationID int64) (models.Notification, error) {
	if _, err := GetUserNotification(userID, notificationID); err != nil {
		return models.Notification{}, err
	}

	if _, err := config.DB.Exec(`
		UPDATE notifications
		SET is_read = 1, read_at = COALESCE(read_at, UTC_TIMESTAMP())
		WHERE id = ? AND user_id = ?
	`, notificationID, userID); err != nil {
		return models.Notification{}, err
	}

	return GetUserNotification(userID, notificationID)
}

func MarkNotificationUnread(userID, notificationID int64) (models.Notification, error) {
	if _, err := GetUserNotification(userID, notificationID); err != nil {
		return models.Notification{}, err
	}

	if _, err := config.DB.Exec(`
		UPDATE notifications
		SET is_read = 0, read_at = NULL
		WHERE id = ? AND user_id = ?
	`, notificationID, userID); err != nil {
		return models.Notification{}, err
	}

	return GetUserNotification(userID, notificationID)
}

func MarkAllNotificationsRead(userID int64) (int64, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, ErrUserNotFound
		}
		return 0, err
	}
	if !user.IsActive {
		return 0, ErrUserInactive
	}

	result, err := config.DB.Exec(`
		UPDATE notifications
		SET is_read = 1, read_at = COALESCE(read_at, UTC_TIMESTAMP())
		WHERE user_id = ? AND is_read = 0
	`, userID)
	if err != nil {
		return 0, err
	}

	affected, err := result.RowsAffected()
	if err != nil {
		return 0, err
	}

	return affected, nil
}

func DeleteUserNotification(userID, notificationID int64) (models.Notification, error) {
	notification, err := GetUserNotification(userID, notificationID)
	if err != nil {
		return models.Notification{}, err
	}

	if _, err := config.DB.Exec(`
		DELETE FROM notifications
		WHERE id = ? AND user_id = ?
	`, notificationID, userID); err != nil {
		return models.Notification{}, err
	}

	return notification, nil
}

func CreateUserNotification(notification models.Notification) (models.Notification, error) {
	user, err := GetUserByID(notification.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Notification{}, ErrUserNotFound
		}
		return models.Notification{}, err
	}
	if !user.IsActive {
		return models.Notification{}, ErrUserInactive
	}
	if err := notification.Validate(); err != nil {
		return models.Notification{}, err
	}

	result, err := config.DB.Exec(`
		INSERT INTO notifications (user_id, type, title, body, is_read)
		VALUES (?, ?, ?, ?, 0)
	`, notification.UserID, notification.Type, notification.Title, notification.Body)
	if err != nil {
		return models.Notification{}, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return models.Notification{}, err
	}

	return GetUserNotification(notification.UserID, id)
}
