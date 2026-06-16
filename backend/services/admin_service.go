package services

import (
	"strings"
)

func IsAdminEmail(email string) bool {
	normalized := strings.ToLower(strings.TrimSpace(email))
	if normalized == "" {
		return false
	}

	user, err := GetUserByEmail(normalized)
	if err != nil {
		return false
	}

	role, err := GetRoleByID(user.RoleID)
	if err != nil {
		return false
	}

	return strings.EqualFold(strings.TrimSpace(role.Code), "admin")
}
