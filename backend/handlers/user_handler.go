package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"my-go-server/models"
	"my-go-server/services"

	"github.com/go-sql-driver/mysql"
	"golang.org/x/crypto/bcrypt"
)

func GetUsers(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	users, err := services.GetAllUsers()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch users")
		return
	}

	writeSuccess(w, http.StatusOK, "Users fetched successfully", map[string]any{
		"items": users,
	})
}

func CreateUser(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var user models.User

	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if strings.TrimSpace(user.Email) == "" || strings.TrimSpace(user.Password) == "" {
		writeValidationError(w, map[string][]string{
			"email":    {"The email field is required"},
			"password": {"The password field is required"},
		})
		return
	}

	// hash password before saving
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to hash password")
		return
	}

	user.Email = strings.TrimSpace(user.Email)
	user.PasswordHash = string(hashedPassword)

	createdUser, err := services.AddUser(user)
	if err != nil {
		fmt.Println("ADD USER ERROR:", err)

		// check if it's a MySQL error
		if mysqlErr, ok := err.(*mysql.MySQLError); ok {

			// 1062 = duplicate entry
			if mysqlErr.Number == 1062 {
				writeValidationError(w, map[string][]string{
					"email": {"The email has already been taken"},
				})
				return
			}
		}

		writeError(w, http.StatusInternalServerError, "Internal server error")
		return
	}

	writeSuccess(w, http.StatusCreated, "User created successfully", createdUser)
}
