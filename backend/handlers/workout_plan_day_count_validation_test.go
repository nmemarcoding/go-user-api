package handlers

import (
	"bytes"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"my-go-server/config"
	"my-go-server/services"
)

func TestCreateWorkoutPlanDay_RejectsDayNumberAboveDaysPerWeek(t *testing.T) {
	userID := adminHappyPathUserID
	planID := createTemporaryPlanForValidation(t, 3)

	req := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/plans/%d/days", planID), bytes.NewBufferString(`{"day_number":4,"title":"Too Many Days","description":"should fail"}`))
	req.Header.Set("Content-Type", "application/json")
	req = withAuthContext(req, userID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	rec := httptest.NewRecorder()

	CreateWorkoutPlanDay(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d with body %s", http.StatusUnprocessableEntity, rec.Code, rec.Body.String())
	}
}

func TestUpdateWorkoutPlan_RejectsDaysPerWeekBelowSavedDayCount(t *testing.T) {
	userID := adminHappyPathUserID
	planID := createTemporaryPlanForValidation(t, 3)

	createTemporaryPlanDay(t, planID, 1)
	createTemporaryPlanDay(t, planID, 2)
	createTemporaryPlanDay(t, planID, 3)

	req := httptest.NewRequest(http.MethodPut, fmt.Sprintf("/plans/%d", planID), bytes.NewBufferString(`{"name":"Validation Plan Updated","slug":"validation-plan-updated","category_id":4,"days_per_week":2,"description":"should fail","difficulty_level_id":1,"is_active":true}`))
	req.Header.Set("Content-Type", "application/json")
	req = withAuthContext(req, userID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	rec := httptest.NewRecorder()

	UpdateWorkoutPlanHandler(rec, req)

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d with body %s", http.StatusUnprocessableEntity, rec.Code, rec.Body.String())
	}
}

func TestCreateMyPlanSchedule_NormalizesMismatchedDaysPerWeek(t *testing.T) {
	planID := createTemporaryPlanForValidation(t, 3)
	createTemporaryPlanDay(t, planID, 1)
	createTemporaryPlanDay(t, planID, 2)
	createTemporaryPlanDay(t, planID, 3)

	userID := createTemporaryRuntimeUser(t)
	enrollment, err := services.CreateMyPlanEnrollment(services.CreateMyPlanEnrollmentInput{
		UserID:        userID,
		WorkoutPlanID: planID,
		StartedOn:     time.Now().UTC(),
	})
	if err != nil {
		t.Fatalf("failed to create temporary enrollment: %v", err)
	}

	if _, err := config.DB.Exec(`UPDATE workout_plans SET days_per_week = 2 WHERE id = ?`, planID); err != nil {
		t.Fatalf("failed to introduce days_per_week mismatch: %v", err)
	}

	dayIDs := lookupPlanDayIDsByNumber(t, planID)
	weekdayIDs := lookupWeekdayIDs(t, "MON", "WED", "FRI")

	result, err := services.CreateMyPlanSchedule(services.CreateMyPlanScheduleInput{
		UserID:       userID,
		EnrollmentID: enrollment.ID,
		Items: []services.CreateMyPlanScheduleItem{
			{WorkoutPlanDayID: dayIDs[1], WeekdayID: weekdayIDs["MON"]},
			{WorkoutPlanDayID: dayIDs[2], WeekdayID: weekdayIDs["WED"]},
			{WorkoutPlanDayID: dayIDs[3], WeekdayID: weekdayIDs["FRI"]},
		},
	})
	if err != nil {
		t.Fatalf("expected schedule creation to normalize mismatch, got error: %v", err)
	}
	if len(result.Schedule) != 3 {
		t.Fatalf("expected 3 schedule items, got %d", len(result.Schedule))
	}

	plan, err := services.GetWorkoutPlanDetailByID(planID)
	if err != nil {
		t.Fatalf("failed to reload plan after schedule normalization: %v", err)
	}
	if plan.DaysPerWeek != 3 {
		t.Fatalf("expected days_per_week to normalize to 3, got %d", plan.DaysPerWeek)
	}
}

func createTemporaryPlanForValidation(t *testing.T, daysPerWeek int) int64 {
	t.Helper()

	userID := adminHappyPathUserID
	unique := time.Now().UnixNano()
	slug := fmt.Sprintf("validation-plan-%d", unique)
	name := fmt.Sprintf("Validation Plan %d", unique)

	req := httptest.NewRequest(http.MethodPost, "/plans", bytes.NewBufferString(fmt.Sprintf(`{"name":"%s","slug":"%s","category_id":4,"days_per_week":%d,"description":"validation plan","difficulty_level_id":1,"is_active":true}`, name, slug, daysPerWeek)))
	req.Header.Set("Content-Type", "application/json")
	req = withAuthContext(req, userID, adminHappyPathEmail)
	rec := httptest.NewRecorder()

	CreateWorkoutPlanHandler(rec, req)
	if rec.Code != http.StatusCreated {
		t.Fatalf("failed to create temporary plan: %d %s", rec.Code, rec.Body.String())
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan")
	planID := int64(data["plan"].(map[string]any)["id"].(float64))

	t.Cleanup(func() {
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d", planID), nil)
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID)})
		rec := httptest.NewRecorder()
		DeleteWorkoutPlanHandler(rec, req)
	})

	return planID
}

func createTemporaryPlanDay(t *testing.T, planID int64, dayNumber int) int64 {
	t.Helper()

	req := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/plans/%d/days", planID), bytes.NewBufferString(fmt.Sprintf(`{"day_number":%d,"title":"Validation Day %d","description":"validation day"}`, dayNumber, dayNumber)))
	req.Header.Set("Content-Type", "application/json")
	req = withAuthContext(req, adminHappyPathUserID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	rec := httptest.NewRecorder()

	CreateWorkoutPlanDay(rec, req)
	if rec.Code != http.StatusCreated {
		t.Fatalf("failed to create temporary plan day: %d %s", rec.Code, rec.Body.String())
	}

	data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "day")
	return int64(data["day"].(map[string]any)["id"].(float64))
}

func createTemporaryRuntimeUser(t *testing.T) int64 {
	t.Helper()

	var roleID int64
	if err := config.DB.QueryRow(`SELECT id FROM roles WHERE LOWER(code) = 'user' LIMIT 1`).Scan(&roleID); err != nil {
		t.Fatalf("failed to lookup user role: %v", err)
	}

	email := fmt.Sprintf("plan-validation-%d@example.com", time.Now().UnixNano())
	result, err := config.DB.Exec(`
		INSERT INTO users (role_id, email, password_hash, is_active, email_verified_at)
		VALUES (?, ?, ?, 1, UTC_TIMESTAMP())
	`, roleID, email, "validation-hash")
	if err != nil {
		t.Fatalf("failed to create temporary runtime user: %v", err)
	}

	userID, err := result.LastInsertId()
	if err != nil {
		t.Fatalf("failed to read temporary runtime user id: %v", err)
	}

	return userID
}

func lookupPlanDayIDsByNumber(t *testing.T, planID int64) map[int]int64 {
	t.Helper()

	rows, err := config.DB.Query(`
		SELECT id, day_number
		FROM workout_plan_days
		WHERE workout_plan_id = ?
	`, planID)
	if err != nil {
		t.Fatalf("failed to query plan day ids: %v", err)
	}
	defer rows.Close()

	out := map[int]int64{}
	for rows.Next() {
		var id int64
		var dayNumber int
		if err := rows.Scan(&id, &dayNumber); err != nil {
			t.Fatalf("failed to scan plan day row: %v", err)
		}
		out[dayNumber] = id
	}
	if err := rows.Err(); err != nil {
		t.Fatalf("failed while reading plan day ids: %v", err)
	}

	return out
}

func lookupWeekdayIDs(t *testing.T, codes ...string) map[string]int64 {
	t.Helper()

	out := map[string]int64{}
	for _, code := range codes {
		var id int64
		if err := config.DB.QueryRow(`SELECT id FROM weekdays WHERE UPPER(code) = ? LIMIT 1`, code).Scan(&id); err != nil {
			t.Fatalf("failed to lookup weekday %s: %v", code, err)
		}
		out[code] = id
	}
	return out
}
