package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"

	"my-go-server/models"
	"my-go-server/services"

	"github.com/go-sql-driver/mysql"
	"golang.org/x/crypto/bcrypt"
)

func GetUsers(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	users, err := services.GetAllUsers()
	if err != nil {
		http.Error(w, "Failed to fetch users", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(users)
}

func CreateUser(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var user models.User

	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// hash password before saving
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Failed to hash password", http.StatusInternalServerError)
		return
	}

	user.Password = string(hashedPassword)

	createdUser, err := services.AddUser(user)
	if err != nil {
		fmt.Println("ADD USER ERROR:", err)

		// check if it's a MySQL error
		if mysqlErr, ok := err.(*mysql.MySQLError); ok {

			// 1062 = duplicate entry
			if mysqlErr.Number == 1062 {
				http.Error(w, "Email already exists", http.StatusBadRequest)
				return
			}
		}

		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(createdUser)
}
