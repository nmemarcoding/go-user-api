package services

import (
	"database/sql"
	"errors"
	"strings"

	"my-go-server/config"
	"my-go-server/models"
)

var ErrRoleNotFound = errors.New("role not found")

func GetRoleByID(id int64) (models.Role, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM roles
		WHERE id = ?
	`, id)

	var role models.Role
	if err := row.Scan(&role.ID, &role.Code, &role.Name, &role.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Role{}, ErrRoleNotFound
		}
		return models.Role{}, err
	}

	return role, nil
}

func GetRoleByCode(code string) (models.Role, error) {
	row := config.DB.QueryRow(`
		SELECT id, code, name, created_at
		FROM roles
		WHERE code = ?
	`, strings.TrimSpace(strings.ToLower(code)))

	var role models.Role
	if err := row.Scan(&role.ID, &role.Code, &role.Name, &role.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Role{}, ErrRoleNotFound
		}
		return models.Role{}, err
	}

	return role, nil
}
