package middleware

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"strings"

	"my-go-server/utils"

	"github.com/golang-jwt/jwt/v5"
)

// define a custom type for context keys
type contextKey string

const UserIDKey contextKey = "userID"
const EmailKey contextKey = "email"

func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")

		// get Authorization header
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			log.Printf("auth failed: missing authorization header")
			writeUnauthorized(w, "Unauthorized")
			return
		}

		// expected format: Bearer <token>
		headerParts := strings.Split(authHeader, " ")
		if len(headerParts) != 2 || headerParts[0] != "Bearer" {
			log.Printf("auth failed: invalid authorization format")
			writeUnauthorized(w, "Unauthorized")
			return
		}

		tokenString := headerParts[1]

		// parse and validate token
		token, err := jwt.ParseWithClaims(tokenString, &utils.CustomClaims{}, func(token *jwt.Token) (any, error) {
			return utils.JwtSecret, nil
		})

		if err != nil {
			log.Printf("auth failed: invalid or expired token")
			writeUnauthorized(w, "Invalid or expired token")
			return
		}

		// get claims from token
		claims, ok := token.Claims.(*utils.CustomClaims)
		if !ok || !token.Valid {
			log.Printf("auth failed: invalid token claims")
			writeUnauthorized(w, "Invalid or expired token")
			return
		}

		if claims.TokenType != "access" {
			log.Printf("auth failed: wrong token type")
			writeUnauthorized(w, "Invalid or expired token")
			return
		}

		// store user data in request context
		ctx := context.WithValue(r.Context(), UserIDKey, claims.UserID)
		ctx = context.WithValue(ctx, EmailKey, claims.Email)

		// continue to next handler
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func writeUnauthorized(w http.ResponseWriter, message string) {
	w.WriteHeader(http.StatusUnauthorized)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"success": false,
		"message": message,
	})
}
