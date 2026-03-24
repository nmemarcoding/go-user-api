package router

import (
	"net/http"

	"my-go-server/handlers"
	"my-go-server/middleware"

	"github.com/go-chi/chi/v5"
)

func SetupRouter() http.Handler {
	r := chi.NewRouter()

	// public routes
	r.Post("/users", handlers.CreateUser)
	r.Post("/login", handlers.Login)

	// protected routes
	r.Group(func(protected chi.Router) {
		protected.Use(middleware.AuthMiddleware)
		protected.Get("/users", handlers.GetUsers)
	})

	return r
}
