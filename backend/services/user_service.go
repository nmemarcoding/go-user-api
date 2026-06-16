package services

import (
	"database/sql"
	"errors"
	"fmt"
	"my-go-server/config"
	"my-go-server/models"
	"strings"
)

var ErrUserNotFound = errors.New("user not found")
var ErrUserInactive = errors.New("user inactive")

func GetAllUsers() ([]models.User, error) {
	rows, err := config.DB.Query(`
		SELECT id, email, role_id, is_active, email_verified_at, last_login_at, created_at, updated_at
		FROM users
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []models.User

	for rows.Next() {
		user, err := scanUserRows(rows)
		if err != nil {
			return nil, err
		}

		users = append(users, user)
	}

	return users, nil
}

type AdminUserListOptions struct {
	Search   string
	IsActive *bool
	Page     int
	PerPage  int
}

type AdminUserListResult struct {
	Items      []models.User `json:"items"`
	Total      int           `json:"total"`
	Page       int           `json:"page"`
	PerPage    int           `json:"per_page"`
	TotalPages int           `json:"total_pages"`
}

func GetAdminUsers(opts AdminUserListOptions) (AdminUserListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"1 = 1"}
	args := make([]any, 0)

	if search := strings.TrimSpace(opts.Search); search != "" {
		whereClauses = append(whereClauses, "email LIKE ?")
		args = append(args, "%"+search+"%")
	}

	if opts.IsActive != nil {
		whereClauses = append(whereClauses, "is_active = ?")
		args = append(args, *opts.IsActive)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	if err := config.DB.QueryRow(fmt.Sprintf(`SELECT COUNT(*) FROM users WHERE %s`, whereSQL), args...).Scan(&total); err != nil {
		return AdminUserListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT id, email, role_id, is_active, email_verified_at, last_login_at, created_at, updated_at
		FROM users
		WHERE %s
		ORDER BY created_at DESC, id DESC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return AdminUserListResult{}, err
	}
	defer rows.Close()

	items := make([]models.User, 0)
	for rows.Next() {
		user, err := scanUserRows(rows)
		if err != nil {
			return AdminUserListResult{}, err
		}
		items = append(items, user)
	}
	if err := rows.Err(); err != nil {
		return AdminUserListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return AdminUserListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func AddUser(user models.User) (models.User, error) {
	if err := user.Validate(); err != nil {
		return user, err
	}

	result, err := config.DB.Exec(`
		INSERT INTO users (email, password_hash, is_active)
		VALUES (?, ?, ?)
	`, user.Email, user.PasswordHash, true)
	if err != nil {
		return user, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return user, err
	}

	return GetUserByID(id)
}

func GetUserByEmail(email string) (models.User, error) {
	row := config.DB.QueryRow(`
		SELECT id, email, role_id, password_hash, is_active, email_verified_at, last_login_at, created_at, updated_at
		FROM users
		WHERE email = ?
	`, email)

	return scanUserWithPasswordHash(row)
}

func GetUserByID(id int64) (models.User, error) {
	row := config.DB.QueryRow(`
		SELECT id, email, role_id, is_active, email_verified_at, last_login_at, created_at, updated_at
		FROM users
		WHERE id = ?
	`, id)

	return scanUserRow(row)
}

func GetUserByIDWithPasswordHash(id int64) (models.User, error) {
	row := config.DB.QueryRow(`
		SELECT id, email, role_id, password_hash, is_active, email_verified_at, last_login_at, created_at, updated_at
		FROM users
		WHERE id = ?
	`, id)

	return scanUserWithPasswordHash(row)
}

func GetAuthenticatedUser(userID int64) (models.User, bool, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.User{}, false, ErrUserNotFound
		}
		return models.User{}, false, err
	}

	if !user.IsActive {
		return models.User{}, false, ErrUserInactive
	}

	hasProfile, err := UserHasProfile(userID)
	if err != nil {
		return models.User{}, false, err
	}

	return user, hasProfile, nil
}

func UserHasProfile(userID int64) (bool, error) {
	var exists int

	err := config.DB.QueryRow(`
		SELECT 1
		FROM user_profiles
		WHERE user_id = ?
		LIMIT 1
	`, userID).Scan(&exists)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, err
	}

	return true, nil
}

func DeactivateUserAccount(userID int64) error {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrUserNotFound
		}
		return err
	}

	if !user.IsActive {
		return ErrUserInactive
	}

	tx, err := config.BeginTx()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`
		UPDATE users
		SET is_active = 0, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, userID); err != nil {
		return err
	}

	if _, err := tx.Exec(`
		UPDATE user_sessions
		SET revoked_at = UTC_TIMESTAMP(), last_used_at = UTC_TIMESTAMP()
		WHERE user_id = ?
		  AND revoked_at IS NULL
	`, userID); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	return nil
}

func UpdateUserStatus(userID int64, isActive bool) (models.User, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.User{}, ErrUserNotFound
		}
		return models.User{}, err
	}

	if _, err := config.DB.Exec(`
		UPDATE users
		SET is_active = ?, updated_at = UTC_TIMESTAMP()
		WHERE id = ?
	`, isActive, userID); err != nil {
		return models.User{}, err
	}

	return GetUserByID(user.ID)
}

type scanner interface {
	Scan(dest ...any) error
}

func scanUserRow(row scanner) (models.User, error) {
	var user models.User
	var emailVerifiedAt sql.NullTime
	var lastLoginAt sql.NullTime

	err := row.Scan(
		&user.ID,
		&user.Email,
		&user.RoleID,
		&user.IsActive,
		&emailVerifiedAt,
		&lastLoginAt,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		return models.User{}, err
	}

	if emailVerifiedAt.Valid {
		user.EmailVerifiedAt = &emailVerifiedAt.Time
	}
	if lastLoginAt.Valid {
		user.LastLoginAt = &lastLoginAt.Time
	}

	return user, nil
}

func scanUserWithPasswordHash(row scanner) (models.User, error) {
	var user models.User
	var emailVerifiedAt sql.NullTime
	var lastLoginAt sql.NullTime

	err := row.Scan(
		&user.ID,
		&user.Email,
		&user.RoleID,
		&user.PasswordHash,
		&user.IsActive,
		&emailVerifiedAt,
		&lastLoginAt,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		return models.User{}, err
	}

	if emailVerifiedAt.Valid {
		user.EmailVerifiedAt = &emailVerifiedAt.Time
	}
	if lastLoginAt.Valid {
		user.LastLoginAt = &lastLoginAt.Time
	}

	return user, nil
}

func scanUserRows(rows *sql.Rows) (models.User, error) {
	var user models.User
	var emailVerifiedAt sql.NullTime
	var lastLoginAt sql.NullTime

	err := rows.Scan(
		&user.ID,
		&user.Email,
		&user.RoleID,
		&user.IsActive,
		&emailVerifiedAt,
		&lastLoginAt,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		return models.User{}, err
	}

	if emailVerifiedAt.Valid {
		user.EmailVerifiedAt = &emailVerifiedAt.Time
	}
	if lastLoginAt.Valid {
		user.LastLoginAt = &lastLoginAt.Time
	}

	return user, nil
}
