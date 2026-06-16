package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"net/mail"
	"regexp"
	"strings"
	"time"

	"my-go-server/middleware"
	"my-go-server/services"
	"my-go-server/utils"

	"golang.org/x/crypto/bcrypt"
)

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type UserResponse struct {
	ID       int64  `json:"id"`
	Email    string `json:"email"`
	IsActive bool   `json:"is_active"`
}

type LogoutRequest struct {
	RefreshToken string `json:"refresh_token"`
}

type RefreshRequest struct {
	RefreshToken string `json:"refresh_token"`
}

type ForgotPasswordRequest struct {
	Email string `json:"email"`
}

type ResetPasswordRequest struct {
	Token                string `json:"token"`
	Password             string `json:"password"`
	PasswordConfirmation string `json:"password_confirmation"`
}

type ChangePasswordRequest struct {
	CurrentPassword         string `json:"current_password"`
	NewPassword             string `json:"new_password"`
	NewPasswordConfirmation string `json:"new_password_confirmation"`
}

type VerifyEmailRequest struct {
	Token string `json:"token"`
}

func Login(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req LoginRequest

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	user, err := services.GetUserByEmail(req.Email)
	if err != nil {
		http.Error(w, "Invalid email or password", http.StatusUnauthorized)
		return
	}

	if !user.IsActive {
		http.Error(w, "Invalid email or password", http.StatusUnauthorized)
		return
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password))
	if err != nil {
		http.Error(w, "Invalid email or password", http.StatusUnauthorized)
		return
	}

	token, err := utils.GenerateToken(user.ID, user.Email)
	if err != nil {
		http.Error(w, "Failed to generate token", http.StatusInternalServerError)
		return
	}

	refreshToken, err := utils.GenerateRefreshToken()
	if err != nil {
		http.Error(w, "Failed to generate refresh token", http.StatusInternalServerError)
		return
	}

	if err := services.CreateUserSession(user.ID, refreshToken, time.Now().UTC().Add(30*24*time.Hour)); err != nil {
		http.Error(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	resUser := UserResponse{
		ID:       user.ID,
		Email:    user.Email,
		IsActive: user.IsActive,
	}

	writeSuccess(w, http.StatusOK, "Login successful", map[string]any{
		"token":         token,
		"refresh_token": refreshToken,
		"user":          resUser,
	})
}

func Logout(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req LogoutRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"refresh_token": {"Refresh token is required"},
		})
		return
	}

	if strings.TrimSpace(req.RefreshToken) == "" {
		writeValidationError(w, map[string][]string{
			"refresh_token": {"Refresh token is required"},
		})
		return
	}

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	err := services.RevokeUserSession(userID, req.RefreshToken)
	if err != nil {
		if err == services.ErrSessionNotFound {
			writeError(w, http.StatusNotFound, "Session not found")
			return
		}

		writeError(w, http.StatusInternalServerError, "Failed to log out")
		return
	}

	writeSuccess(w, http.StatusOK, "Logged out successfully", map[string]any{})
}

func RefreshAccessToken(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req RefreshRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.RefreshToken) == "" {
		writeError(w, http.StatusUnauthorized, "Invalid refresh token")
		return
	}

	_, accessToken, refreshToken, err := services.RefreshUserSession(req.RefreshToken)
	if err != nil {
		switch err {
		case services.ErrRefreshTokenExpired:
			writeError(w, http.StatusUnauthorized, "Refresh token expired")
		case services.ErrRefreshTokenInvalid:
			writeError(w, http.StatusUnauthorized, "Invalid refresh token")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to refresh access token")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Access token refreshed successfully", map[string]any{
		"access_token":  accessToken,
		"refresh_token": refreshToken,
		"token_type":    "Bearer",
		"expires_in":    int(utils.AccessTokenTTL.Seconds()),
	})
}

func ForgotPassword(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req ForgotPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"email": {"The email field is required"},
		})
		return
	}

	normalizedEmail := strings.ToLower(strings.TrimSpace(req.Email))
	if normalizedEmail == "" {
		writeValidationError(w, map[string][]string{
			"email": {"The email field is required"},
		})
		return
	}

	if _, err := mail.ParseAddress(normalizedEmail); err != nil {
		writeValidationError(w, map[string][]string{
			"email": {"The email must be a valid email address"},
		})
		return
	}

	if err := services.RequestPasswordReset(normalizedEmail); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to process forgot password request")
		return
	}

	writeSuccess(w, http.StatusOK, "If the account exists, a reset link has been sent", map[string]any{})
}

func ResetPassword(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req ResetPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"token": {"The token field is required"},
		})
		return
	}

	validationErrors := validateResetPasswordRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	if err := services.ResetPassword(strings.TrimSpace(req.Token), req.Password); err != nil {
		switch err {
		case services.ErrResetTokenInvalid:
			writeError(w, http.StatusBadRequest, "Invalid reset token")
		case services.ErrResetTokenExpired:
			writeError(w, http.StatusGone, "Reset token expired")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to reset password")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Password has been reset successfully", map[string]any{})
}

func ChangePassword(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req ChangePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"current_password": {"The current password field is required"},
		})
		return
	}

	validationErrors := validateChangePasswordRequest(req)
	if len(validationErrors) > 0 {
		writeValidationError(w, validationErrors)
		return
	}

	if err := services.ChangePassword(userID, req.CurrentPassword, req.NewPassword); err != nil {
		switch err {
		case services.ErrCurrentPasswordIncorrect:
			writeError(w, http.StatusBadRequest, "Current password is incorrect")
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to change password")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Password changed successfully", map[string]any{})
}

func VerifyEmail(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req VerifyEmailRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeValidationError(w, map[string][]string{
			"token": {"The token field is required"},
		})
		return
	}

	if strings.TrimSpace(req.Token) == "" {
		writeValidationError(w, map[string][]string{
			"token": {"The token field is required"},
		})
		return
	}

	if err := services.VerifyEmail(strings.TrimSpace(req.Token)); err != nil {
		switch err {
		case services.ErrVerificationTokenInvalid:
			writeError(w, http.StatusBadRequest, "Invalid verification token")
		case services.ErrVerificationTokenExpired:
			writeError(w, http.StatusGone, "Verification token expired")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to verify email")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Email verified successfully", map[string]any{})
}

func ResendVerificationEmail(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if err := services.ResendVerificationEmail(userID); err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		case services.ErrEmailAlreadyVerified:
			writeError(w, http.StatusConflict, "Email is already verified")
		case services.ErrVerificationResendTooSoon:
			writeError(w, http.StatusTooManyRequests, "Please wait before requesting another verification email")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to resend verification email")
		}
		return
	}

	writeSuccess(w, http.StatusOK, "Verification email has been sent", map[string]any{})
}

func GetCurrentUser(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
	if !ok || userID <= 0 {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	user, hasProfile, err := services.GetAuthenticatedUser(userID)
	if err != nil {
		switch err {
		case services.ErrUserNotFound, services.ErrUserInactive:
			log.Printf("auth/me failed: user unavailable for user_id=%d", userID)
			writeError(w, http.StatusUnauthorized, "Unauthorized")
		default:
			writeError(w, http.StatusInternalServerError, "Failed to fetch current user")
		}
		return
	}

	log.Printf("auth/me succeeded: user_id=%d", userID)
	writeSuccess(w, http.StatusOK, "Current user fetched successfully", map[string]any{
		"user": map[string]any{
			"id":                user.ID,
			"email":             user.Email,
			"is_active":         user.IsActive,
			"email_verified_at": user.EmailVerifiedAt,
			"has_profile":       hasProfile,
		},
	})
}

func validateResetPasswordRequest(req ResetPasswordRequest) map[string][]string {
	validationErrors := map[string][]string{}

	if strings.TrimSpace(req.Token) == "" {
		validationErrors["token"] = []string{"The token field is required"}
	}

	if req.Password == "" {
		validationErrors["password"] = []string{"The password field is required"}
	}

	if req.PasswordConfirmation == "" {
		validationErrors["password_confirmation"] = []string{"The password confirmation field is required"}
	}

	if req.Password != "" && req.PasswordConfirmation != "" && req.Password != req.PasswordConfirmation {
		validationErrors["password"] = append(validationErrors["password"], "The password confirmation does not match")
	}

	if req.Password != "" && !isStrongPassword(req.Password) {
		validationErrors["password"] = append(validationErrors["password"], "The password must be at least 8 characters and include uppercase, lowercase, number, and special character")
	}

	return validationErrors
}

func validateChangePasswordRequest(req ChangePasswordRequest) map[string][]string {
	validationErrors := map[string][]string{}

	if req.CurrentPassword == "" {
		validationErrors["current_password"] = []string{"The current password field is required"}
	}

	if req.NewPassword == "" {
		validationErrors["new_password"] = []string{"The new password field is required"}
	}

	if req.NewPasswordConfirmation == "" {
		validationErrors["new_password_confirmation"] = []string{"The new password confirmation field is required"}
	}

	if req.NewPassword != "" && req.NewPasswordConfirmation != "" && req.NewPassword != req.NewPasswordConfirmation {
		validationErrors["new_password"] = append(validationErrors["new_password"], "The new password confirmation does not match")
	}

	if req.NewPassword != "" && !isStrongPassword(req.NewPassword) {
		validationErrors["new_password"] = append(validationErrors["new_password"], "The new password must be at least 8 characters and include uppercase, lowercase, number, and special character")
	}

	if req.CurrentPassword != "" && req.NewPassword != "" && req.CurrentPassword == req.NewPassword {
		validationErrors["new_password"] = append(validationErrors["new_password"], "The new password must be different from the current password")
	}

	return validationErrors
}

func isStrongPassword(password string) bool {
	if len(password) < 8 {
		return false
	}

	hasUpper := regexp.MustCompile(`[A-Z]`).MatchString(password)
	hasLower := regexp.MustCompile(`[a-z]`).MatchString(password)
	hasNumber := regexp.MustCompile(`[0-9]`).MatchString(password)
	hasSpecial := regexp.MustCompile(`[^A-Za-z0-9]`).MatchString(password)

	return hasUpper && hasLower && hasNumber && hasSpecial
}
