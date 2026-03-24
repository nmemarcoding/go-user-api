package services

import (
	"my-go-server/config"
	"my-go-server/models"
)

func GetAllUsers() ([]models.User, error) {
	rows, err := config.DB.Query(`
		SELECT id, first_name, last_name, email
		FROM users
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []models.User

	for rows.Next() {
		var user models.User

		err := rows.Scan(
			&user.ID,
			&user.FirstName,
			&user.LastName,
			&user.Email,
		)
		if err != nil {
			return nil, err
		}

		users = append(users, user)
	}

	return users, nil
}

func AddUser(user models.User) (models.User, error) {
	result, err := config.DB.Exec(`
		INSERT INTO users (first_name, last_name, email, password)
		VALUES (?, ?, ?, ?)
	`, user.FirstName, user.LastName, user.Email, user.Password)
	if err != nil {
		return user, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return user, err
	}

	user.ID = int(id)
	user.Password = ""
	return user, nil
}

func GetUserByEmail(email string) (models.User, error) {
	var user models.User

	err := config.DB.QueryRow(`
		SELECT id, first_name, last_name, email, password
		FROM users
		WHERE email = ?
	`, email).Scan(
		&user.ID,
		&user.FirstName,
		&user.LastName,
		&user.Email,
		&user.Password,
	)

	return user, err
}
