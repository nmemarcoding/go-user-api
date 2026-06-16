package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestGetWorkoutSession_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSession(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionExercises_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/exercises", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionExercises(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetNextWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/next-exercise", nil)
	rec := httptest.NewRecorder()

	GetNextWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetNextWorkoutSessionSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/next-set", nil)
	rec := httptest.NewRecorder()

	GetNextWorkoutSessionSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionProgress_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/progress", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionProgress(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionSummary_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/summary", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionSummary(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionExerciseSets_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/exercises/1/sets", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionExerciseSets(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestGetWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/workouts/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	GetWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/workouts/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	UpdateWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/workouts/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	PatchWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCompleteWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/1/sets/1/complete", nil)
	rec := httptest.NewRecorder()

	CompleteWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestCompleteWorkoutSessionExerciseSetRest_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/1/sets/1/rest/complete", nil)
	rec := httptest.NewRecorder()

	CompleteWorkoutSessionExerciseSetRest(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUncompleteWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/1/sets/1/uncomplete", nil)
	rec := httptest.NewRecorder()

	UncompleteWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestSkipWorkoutSessionExerciseSetRest_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/1/sets/1/rest/skip", nil)
	rec := httptest.NewRecorder()

	SkipWorkoutSessionExerciseSetRest(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/workouts/1/exercises/1/sets/1", nil)
	rec := httptest.NewRecorder()

	DeleteWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestAddWorkoutSessionExerciseSet_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/1/sets", nil)
	rec := httptest.NewRecorder()

	AddWorkoutSessionExerciseSet(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestAddWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises", nil)
	rec := httptest.NewRecorder()

	AddWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestUpdateWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPut, "/workouts/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	UpdateWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestPatchWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/workouts/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	PatchWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestDeleteWorkoutSessionExercise_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodDelete, "/workouts/1/exercises/1", nil)
	rec := httptest.NewRecorder()

	DeleteWorkoutSessionExercise(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}

func TestReorderWorkoutSessionExercises_RequiresAuth(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/workouts/1/exercises/reorder", nil)
	rec := httptest.NewRecorder()

	ReorderWorkoutSessionExercises(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status %d, got %d", http.StatusUnauthorized, rec.Code)
	}
}
