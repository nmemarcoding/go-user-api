package handlers

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
)

func TestWorkoutRuntimeHappyPath_ReadEndpoints(t *testing.T) {
	userID := runtimeHappyPathUserID
	tokenEmail := runtimeHappyPathEmail
	workoutID := runtimeHappyPathWorkoutID

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)

		GetWorkoutHistory(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "items")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/current", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)

		GetCurrentWorkoutSession(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "session")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/"+strconv.FormatInt(workoutID, 10), nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, map[string]string{"workoutId": strconv.FormatInt(workoutID, 10)})

		GetWorkoutSession(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "session")
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/next-exercise", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, map[string]string{"workoutId": strconv.FormatInt(workoutID, 10)})

		GetNextWorkoutSessionExercise(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "next_exercise")
		nextExercise, ok := data["next_exercise"].(map[string]any)
		if !ok || nextExercise["id"] == nil {
			t.Fatalf("expected next_exercise object with id, got %v", data["next_exercise"])
		}
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/next-set", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, map[string]string{"workoutId": strconv.FormatInt(workoutID, 10)})

		GetNextWorkoutSessionSet(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "next_set", "exercise")
		nextSet, ok := data["next_set"].(map[string]any)
		if !ok || nextSet["id"] == nil {
			t.Fatalf("expected next_set object with id, got %v", data["next_set"])
		}
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/progress", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, map[string]string{"workoutId": strconv.FormatInt(workoutID, 10)})

		GetWorkoutSessionProgress(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "completed_sets", "total_sets", "completed_exercises", "total_exercises", "percent_complete")
		if data["completed_sets"] == nil || data["total_sets"] == nil {
			t.Fatalf("expected completed_sets and total_sets, got %v", data)
		}
	}
}

func TestWorkoutRuntimeHappyPath_HistorySummary(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/history/workouts?status=completed&page=1&per_page=5", nil)
	rec := httptest.NewRecorder()
	req = withAuthContext(req, runtimeHappyPathUserID, runtimeHappyPathEmail)

	GetWorkoutHistorySummary(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}
	assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "total_workouts", "completed_workouts", "abandoned_workouts", "total_duration_seconds", "total_volume")
}

func TestWorkoutRuntimeHappyPath_SetLifecycle(t *testing.T) {
	userID := runtimeHappyPathUserID
	tokenEmail := runtimeHappyPathEmail
	workoutID := runtimeHappyPathWorkoutID
	workoutExerciseID := runtimeHappyPathWorkoutExerciseID
	setID := runtimeHappyPathWorkoutSetID

	setPath := map[string]string{
		"workoutId":         strconv.FormatInt(workoutID, 10),
		"workoutExerciseId": strconv.FormatInt(workoutExerciseID, 10),
		"setId":             strconv.FormatInt(setID, 10),
	}

	{
		req := httptest.NewRequest(http.MethodGet, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/exercises/"+strconv.FormatInt(workoutExerciseID, 10)+"/sets/"+strconv.FormatInt(setID, 10), nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, setPath)

		GetWorkoutSessionExerciseSet(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workout_session_exercise_set")
	}

	{
		body := bytes.NewBufferString(`{"rest_seconds_actual":92}`)
		req := httptest.NewRequest(http.MethodPost, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/exercises/"+strconv.FormatInt(workoutExerciseID, 10)+"/sets/"+strconv.FormatInt(setID, 10)+"/rest/complete", body)
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, setPath)

		CompleteWorkoutSessionExerciseSetRest(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workout_session_exercise_set")
		setData, ok := data["workout_session_exercise_set"].(map[string]any)
		if !ok || setData["rest_seconds_actual"] == nil {
			t.Fatalf("expected rest_seconds_actual in set response, got %v", data["workout_session_exercise_set"])
		}
	}

	{
		req := httptest.NewRequest(http.MethodPost, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/exercises/"+strconv.FormatInt(workoutExerciseID, 10)+"/sets/"+strconv.FormatInt(setID, 10)+"/rest/skip", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, setPath)

		SkipWorkoutSessionExerciseSetRest(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workout_session_exercise_set")
	}

	{
		req := httptest.NewRequest(http.MethodPost, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/exercises/"+strconv.FormatInt(workoutExerciseID, 10)+"/sets/"+strconv.FormatInt(setID, 10)+"/uncomplete", nil)
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, setPath)

		UncompleteWorkoutSessionExerciseSet(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workout_session_exercise_set")
	}

	{
		body := bytes.NewBufferString(`{"actual_reps":10,"actual_weight_value":64,"actual_weight_unit":"kg"}`)
		req := httptest.NewRequest(http.MethodPost, "/workouts/"+strconv.FormatInt(workoutID, 10)+"/exercises/"+strconv.FormatInt(workoutExerciseID, 10)+"/sets/"+strconv.FormatInt(setID, 10)+"/complete", body)
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		req = withAuthContext(req, userID, tokenEmail)
		req = withChiParams(req, setPath)

		CompleteWorkoutSessionExerciseSet(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		data := assertEnvelopeKeys(t, decodeJSONResponse(t, rec), "workout_session_exercise_set")
		setData, ok := data["workout_session_exercise_set"].(map[string]any)
		if !ok || setData["is_completed"] != true {
			t.Fatalf("expected completed set, got %v", data["workout_session_exercise_set"])
		}
	}
}
