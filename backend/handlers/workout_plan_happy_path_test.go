package handlers

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"my-go-server/config"
)

func TestWorkoutPlanHappyPath_ReadEndpoints(t *testing.T) {
	userID := adminHappyPathUserID

	{
		req := httptest.NewRequest(http.MethodGet, "/plans", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)

		GetWorkoutPlans(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1"})

		GetWorkoutPlan(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1"})

		GetWorkoutPlanDays(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})

		GetWorkoutPlanDay(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "day")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})

		GetWorkoutPlanDayExercises(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})
		req = withChiParams(req, map[string]string{"planDayExerciseId": "1"})

		GetWorkoutPlanDayExercise(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1/sets", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})
		req = withChiParams(req, map[string]string{"planDayExerciseId": "1"})

		GetWorkoutPlanDayExerciseSets(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items", "target_set_summary")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises/1/sets/1", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})
		req = withChiParams(req, map[string]string{"planDayExerciseId": "1", "planSetId": "1"})

		GetWorkoutPlanDayExerciseSet(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise_set")
	}
}

func TestWorkoutPlanHappyPath_CreateUpdatePatchDeletePlan(t *testing.T) {
	userID := adminHappyPathUserID
	unique := time.Now().UnixNano()
	createSlug := fmt.Sprintf("happy-path-plan-%d", unique)
	updateSlug := fmt.Sprintf("happy-path-plan-updated-%d", unique)

	createReq := httptest.NewRequest(http.MethodPost, "/plans", bytes.NewBufferString(fmt.Sprintf(`{"name":"Happy Path Plan %d","slug":"%s","category_id":4,"days_per_week":3,"description":"temp plan","difficulty_level_id":1,"is_active":true}`, unique, createSlug)))
	createReq.Header.Set("Content-Type", "application/json")
	createReq = withAuthContext(createReq, userID, adminHappyPathEmail)
	createRec := httptest.NewRecorder()

	CreateWorkoutPlanHandler(createRec, createReq)
	if createRec.Code != http.StatusCreated {
		t.Fatalf("expected status %d, got %d", http.StatusCreated, createRec.Code)
	}
	createData := assertEnvelopeKeys(t, decodeJSONResponse(t, createRec), "plan")
	plan := createData["plan"].(map[string]any)
	planID := int64(plan["id"].(float64))

	updateReq := httptest.NewRequest(http.MethodPut, fmt.Sprintf("/plans/%d", planID), bytes.NewBufferString(fmt.Sprintf(`{"name":"Happy Path Plan Updated %d","slug":"%s","category_id":4,"days_per_week":4,"description":"updated plan","difficulty_level_id":1,"is_active":true}`, unique, updateSlug)))
	updateReq.Header.Set("Content-Type", "application/json")
	updateReq = withAuthContext(updateReq, userID, adminHappyPathEmail)
	updateReq = withChiParams(updateReq, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	updateRec := httptest.NewRecorder()

	UpdateWorkoutPlanHandler(updateRec, updateReq)
	if updateRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, updateRec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, updateRec), "plan")

	patchReq := httptest.NewRequest(http.MethodPatch, fmt.Sprintf("/plans/%d", planID), bytes.NewBufferString(`{"description":"patched plan description"}`))
	patchReq.Header.Set("Content-Type", "application/json")
	patchReq = withAuthContext(patchReq, userID, adminHappyPathEmail)
	patchReq = withChiParams(patchReq, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	patchRec := httptest.NewRecorder()

	PatchWorkoutPlanHandler(patchRec, patchReq)
	if patchRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, patchRec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, patchRec), "plan")

	deleteReq := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d", planID), nil)
	deleteReq = withAuthContext(deleteReq, userID, adminHappyPathEmail)
	deleteReq = withChiParams(deleteReq, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	deleteRec := httptest.NewRecorder()

	DeleteWorkoutPlanHandler(deleteRec, deleteReq)
	if deleteRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, deleteRec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, deleteRec), "plan")

	getDeletedReq := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/plans/%d", planID), nil)
	getDeletedReq = withAuthContext(getDeletedReq, userID, adminHappyPathEmail)
	getDeletedReq = withChiParams(getDeletedReq, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	getDeletedRec := httptest.NewRecorder()

	GetWorkoutPlan(getDeletedRec, getDeletedReq)
	if getDeletedRec.Code != http.StatusNotFound {
		t.Fatalf("expected status %d, got %d", http.StatusNotFound, getDeletedRec.Code)
	}

	listAfterDeleteReq := httptest.NewRequest(http.MethodGet, "/plans", nil)
	listAfterDeleteReq = withAuthContext(listAfterDeleteReq, userID, adminHappyPathEmail)
	listAfterDeleteRec := httptest.NewRecorder()
	GetWorkoutPlans(listAfterDeleteRec, listAfterDeleteReq)
	if listAfterDeleteRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, listAfterDeleteRec.Code)
	}
	listAfterDeleteData := assertEnvelopeKeys(t, decodeJSONResponse(t, listAfterDeleteRec), "items")
	items, ok := listAfterDeleteData["items"].([]any)
	if !ok {
		t.Fatalf("expected items array, got %T", listAfterDeleteData["items"])
	}
	for _, item := range items {
		row, ok := item.(map[string]any)
		if !ok {
			t.Fatalf("unexpected list item shape: %T", item)
		}
		if row["slug"] == updateSlug || row["slug"] == createSlug {
			t.Fatalf("deleted plan %q still appears in default list response", row["slug"])
		}
	}

	inactiveAfterDeleteReq := httptest.NewRequest(http.MethodGet, "/plans?is_active=false", nil)
	inactiveAfterDeleteReq = withAuthContext(inactiveAfterDeleteReq, userID, adminHappyPathEmail)
	inactiveAfterDeleteRec := httptest.NewRecorder()
	GetWorkoutPlans(inactiveAfterDeleteRec, inactiveAfterDeleteReq)
	if inactiveAfterDeleteRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, inactiveAfterDeleteRec.Code)
	}
	inactiveAfterDeleteData := assertEnvelopeKeys(t, decodeJSONResponse(t, inactiveAfterDeleteRec), "items")
	inactiveItems, ok := inactiveAfterDeleteData["items"].([]any)
	if !ok {
		t.Fatalf("expected items array, got %T", inactiveAfterDeleteData["items"])
	}
	for _, item := range inactiveItems {
		row, ok := item.(map[string]any)
		if !ok {
			t.Fatalf("unexpected list item shape: %T", item)
		}
		if row["slug"] == updateSlug || row["slug"] == createSlug {
			t.Fatalf("deleted plan %q still appears in inactive list response", row["slug"])
		}
	}
}

func TestWorkoutPlanHappyPath_NestedDayExerciseSetCrudAndReorder(t *testing.T) {
	userID := adminHappyPathUserID
	planID := createTemporaryPlanForValidation(t, 6)
	exerciseID := runtimeHappyPathExerciseHistoryExerciseID
	dayNumber := int64(4)
	updatedDayNumber := dayNumber + 1

	dayCreateReq := httptest.NewRequest(http.MethodPost, "/plans/1/days", bytes.NewBufferString(fmt.Sprintf(`{"day_number":%d,"title":"Happy Path Day","description":"temporary day"}`, dayNumber)))
	dayCreateReq.Header.Set("Content-Type", "application/json")
	dayCreateReq = withAuthContext(dayCreateReq, userID, adminHappyPathEmail)
	dayCreateReq = withChiParams(dayCreateReq, map[string]string{"planId": fmt.Sprintf("%d", planID)})
	dayCreateRec := httptest.NewRecorder()

	CreateWorkoutPlanDay(dayCreateRec, dayCreateReq)
	if dayCreateRec.Code != http.StatusCreated {
		t.Logf("create day response: %s", dayCreateRec.Body.String())
		t.Fatalf("expected status %d, got %d", http.StatusCreated, dayCreateRec.Code)
	}
	dayCreateData := assertEnvelopeKeys(t, decodeJSONResponse(t, dayCreateRec), "day")
	day := dayCreateData["day"].(map[string]any)
	dayID := int64(day["id"].(float64))

	t.Cleanup(func() {
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d/days/%d", planID, dayID), nil)
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		rec := httptest.NewRecorder()
		DeleteWorkoutPlanDay(rec, req)
	})

	exerciseCreateReq := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/plans/%d/days/%d/exercises", planID, dayID), bytes.NewBufferString(fmt.Sprintf(`{"exercise_id":%d,"order_index":98,"notes":"temporary exercise","default_rest_seconds":90}`, exerciseID)))
	exerciseCreateReq.Header.Set("Content-Type", "application/json")
	exerciseCreateReq = withAuthContext(exerciseCreateReq, userID, adminHappyPathEmail)
	exerciseCreateReq = withChiParams(exerciseCreateReq, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
	exerciseCreateRec := httptest.NewRecorder()

	CreateWorkoutPlanDayExercise(exerciseCreateRec, exerciseCreateReq)
	if exerciseCreateRec.Code != http.StatusCreated {
		t.Logf("create exercise response: %s", exerciseCreateRec.Body.String())
		t.Fatalf("expected status %d, got %d", http.StatusCreated, exerciseCreateRec.Code)
	}
	exerciseCreateData := assertEnvelopeKeys(t, decodeJSONResponse(t, exerciseCreateRec), "plan_day_exercise")
	exercise := exerciseCreateData["plan_day_exercise"].(map[string]any)
	planDayExerciseID := int64(exercise["id"].(float64))

	t.Cleanup(func() {
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d/days/%d/exercises/%d", planID, dayID, planDayExerciseID), nil)
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID)})
		rec := httptest.NewRecorder()
		DeleteWorkoutPlanDayExercise(rec, req)
	})

	setCreateReq := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets", planID, dayID, planDayExerciseID), bytes.NewBufferString(`{"set_number":98,"target_reps_min":8,"target_reps_max":10,"target_weight_value":null,"target_weight_unit":null,"rest_seconds":90}`))
	setCreateReq.Header.Set("Content-Type", "application/json")
	setCreateReq = withAuthContext(setCreateReq, userID, adminHappyPathEmail)
	setCreateReq = withChiParams(setCreateReq, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
	setCreateReq = withChiParams(setCreateReq, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID)})
	setCreateRec := httptest.NewRecorder()

	CreateWorkoutPlanDayExerciseSet(setCreateRec, setCreateReq)
	if setCreateRec.Code != http.StatusCreated {
		t.Logf("create set response: %s", setCreateRec.Body.String())
		t.Fatalf("expected status %d, got %d", http.StatusCreated, setCreateRec.Code)
	}
	setCreateData := assertEnvelopeKeys(t, decodeJSONResponse(t, setCreateRec), "plan_day_exercise_set", "target_set_summary")
	setMap := setCreateData["plan_day_exercise_set"].(map[string]any)
	planSetID := int64(setMap["id"].(float64))

	t.Cleanup(func() {
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets/%d", planID, dayID, planDayExerciseID, planSetID), nil)
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID), "planSetId": fmt.Sprintf("%d", planSetID)})
		rec := httptest.NewRecorder()
		DeleteWorkoutPlanDayExerciseSet(rec, req)
	})

	{
		req := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets/%d", planID, dayID, planDayExerciseID, planSetID), nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID), "planSetId": fmt.Sprintf("%d", planSetID)})

		GetWorkoutPlanDayExerciseSet(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise_set")
	}

	{
		req := httptest.NewRequest(http.MethodPut, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets/%d", planID, dayID, planDayExerciseID, planSetID), bytes.NewBufferString(`{"set_number":98,"target_reps_min":6,"target_reps_max":8,"target_weight_value":60,"target_weight_unit":"kg","rest_seconds":60}`))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID), "planSetId": fmt.Sprintf("%d", planSetID)})

		UpdateWorkoutPlanDayExerciseSet(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise_set", "target_set_summary")
	}

	{
		req := httptest.NewRequest(http.MethodPatch, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets/%d", planID, dayID, planDayExerciseID, planSetID), bytes.NewBufferString(`{"rest_seconds":75}`))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID), "planSetId": fmt.Sprintf("%d", planSetID)})

		PatchWorkoutPlanDayExerciseSet(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise_set", "target_set_summary")
	}

	{
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d/days/%d/exercises/%d/sets/%d", planID, dayID, planDayExerciseID, planSetID), nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID), "planSetId": fmt.Sprintf("%d", planSetID)})

		DeleteWorkoutPlanDayExerciseSet(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise_set")
	}

	{
		req := httptest.NewRequest(http.MethodPut, fmt.Sprintf("/plans/%d/days/%d/exercises/%d", planID, dayID, planDayExerciseID), bytes.NewBufferString(fmt.Sprintf(`{"exercise_id":%d,"order_index":98,"notes":"updated","default_rest_seconds":90}`, exerciseID)))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID)})

		UpdateWorkoutPlanDayExercise(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise")
	}

	{
		req := httptest.NewRequest(http.MethodPatch, fmt.Sprintf("/plans/%d/days/%d/exercises/%d", planID, dayID, planDayExerciseID), bytes.NewBufferString(`{"notes":"patched"}`))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID)})

		PatchWorkoutPlanDayExercise(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise")
	}

	{
		req := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/plans/%d/days/%d/exercises/%d", planID, dayID, planDayExerciseID), nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})
		req = withChiParams(req, map[string]string{"planDayExerciseId": fmt.Sprintf("%d", planDayExerciseID)})

		DeleteWorkoutPlanDayExercise(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "plan_day_exercise")
	}

	{
		req := httptest.NewRequest(http.MethodPut, fmt.Sprintf("/plans/%d/days/%d", planID, dayID), bytes.NewBufferString(fmt.Sprintf(`{"day_number":%d,"title":"Updated Happy Path Day","description":"updated day"}`, updatedDayNumber)))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})

		UpdateWorkoutPlanDay(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "day")
	}

	{
		req := httptest.NewRequest(http.MethodPatch, fmt.Sprintf("/plans/%d/days/%d", planID, dayID), bytes.NewBufferString(`{"description":"patched day"}`))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, adminHappyPathEmail)
		req = withChiParams(req, map[string]string{"planId": fmt.Sprintf("%d", planID), "planDayId": fmt.Sprintf("%d", dayID)})

		PatchWorkoutPlanDay(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "day")
	}
}

func nextFreeWorkoutPlanDayNumber(t *testing.T, planID int64) int64 {
	t.Helper()

	var maxDay sql.NullInt64
	if err := config.DB.QueryRow(`SELECT MAX(day_number) FROM workout_plan_days WHERE workout_plan_id = ?`, planID).Scan(&maxDay); err != nil {
		t.Fatalf("failed to load max workout plan day number: %v", err)
	}
	if !maxDay.Valid {
		return 1
	}
	return maxDay.Int64 + 1
}

func TestWorkoutPlanHappyPath_ReorderPlanDayExercises(t *testing.T) {
	userID := adminHappyPathUserID

	listReq := httptest.NewRequest(http.MethodGet, "/plans/1/days/1/exercises", nil)
	listReq = withAuthContext(listReq, userID, adminHappyPathEmail)
	listReq = withChiParams(listReq, map[string]string{"planId": "1", "planDayId": "1"})
	listRec := httptest.NewRecorder()
	GetWorkoutPlanDayExercises(listRec, listReq)
	if listRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, listRec.Code)
	}
	listData := assertEnvelopeKeys(t, decodeJSONResponse(t, listRec), "items")
	items, ok := listData["items"].([]any)
	if !ok || len(items) < 2 {
		t.Fatalf("expected at least two exercises to reorder, got %v", listData["items"])
	}

	originalIDs := make([]int64, 0, len(items))
	for _, item := range items {
		row, ok := item.(map[string]any)
		if !ok {
			t.Fatalf("unexpected item shape: %T", item)
		}
		originalIDs = append(originalIDs, int64(row["id"].(float64)))
	}

	reversed := make([]int64, len(originalIDs))
	copy(reversed, originalIDs)
	for i := 0; i < len(reversed)/2; i++ {
		j := len(reversed) - 1 - i
		reversed[i], reversed[j] = reversed[j], reversed[i]
	}

	orderItems := make([]map[string]any, 0, len(reversed))
	for idx, id := range reversed {
		orderItems = append(orderItems, map[string]any{
			"id":          id,
			"order_index": idx + 1,
		})
	}
	payloadBytes, _ := json.Marshal(map[string]any{"items": orderItems})

	req := httptest.NewRequest(http.MethodPost, "/plans/1/days/1/exercises/reorder", bytes.NewBuffer(payloadBytes))
	req.Header.Set("Content-Type", "application/json")
	req = withAuthContext(req, userID, adminHappyPathEmail)
	req = withChiParams(req, map[string]string{"planId": "1", "planDayId": "1"})
	rec := httptest.NewRecorder()

	ReorderWorkoutPlanDayExercises(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")

	restoreItems := make([]map[string]any, 0, len(originalIDs))
	for idx, id := range originalIDs {
		restoreItems = append(restoreItems, map[string]any{
			"id":          id,
			"order_index": idx + 1,
		})
	}
	restoreBytes, _ := json.Marshal(map[string]any{"items": restoreItems})
	restoreReq := httptest.NewRequest(http.MethodPost, "/plans/1/days/1/exercises/reorder", bytes.NewBuffer(restoreBytes))
	restoreReq.Header.Set("Content-Type", "application/json")
	restoreReq = withAuthContext(restoreReq, userID, adminHappyPathEmail)
	restoreReq = withChiParams(restoreReq, map[string]string{"planId": "1", "planDayId": "1"})
	restoreRec := httptest.NewRecorder()
	ReorderWorkoutPlanDayExercises(restoreRec, restoreReq)
	if restoreRec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, restoreRec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, restoreRec), "items")
}
