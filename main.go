package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/joho/godotenv"

	"my-go-server/config"
	"my-go-server/router"
)

func main() {
	// load .env file
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	config.ConnectDB()

	r := router.SetupRouter()

	fmt.Println("Server running on http://localhost:8080")

	err = http.ListenAndServe(":8080", r)
	if err != nil {
		log.Fatal(err)
	}
}
