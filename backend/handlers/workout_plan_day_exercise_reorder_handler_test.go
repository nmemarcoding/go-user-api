package handlers

import (
	"testing"

	"my-go-server/services"
)

func TestNormalizeReorderWorkoutPlanDayExercisesRequest_AcceptsOrderShortcut(t *testing.T) {
	items, errorsMap := normalizeReorderWorkoutPlanDayExercisesRequest(ReorderWorkoutPlanDayExercisesRequest{
		Order: []int64{7, 9, 11},
	})

	if len(errorsMap) > 0 {
		t.Fatalf("expected no validation errors, got %#v", errorsMap)
	}

	if len(items) != 3 {
		t.Fatalf("expected 3 items, got %d", len(items))
	}

	want := []services.ReorderWorkoutPlanDayExerciseItem{
		{ID: 7, OrderIndex: 1},
		{ID: 9, OrderIndex: 2},
		{ID: 11, OrderIndex: 3},
	}
	for i, item := range items {
		if item != want[i] {
			t.Fatalf("item %d = %#v, want %#v", i, item, want[i])
		}
	}
}

func TestNormalizeReorderWorkoutPlanDayExercisesRequest_RejectsEmptyBody(t *testing.T) {
	_, errorsMap := normalizeReorderWorkoutPlanDayExercisesRequest(ReorderWorkoutPlanDayExercisesRequest{})

	if len(errorsMap) == 0 {
		t.Fatal("expected validation errors, got none")
	}

	bodyErrors := errorsMap["body"]
	if len(bodyErrors) == 0 {
		t.Fatalf("expected body validation error, got %#v", errorsMap)
	}

	if bodyErrors[0] != "Expected body shape: {\"items\":[{\"id\":1,\"order_index\":1}]} or {\"order\":[1,2,3]}" {
		t.Fatalf("unexpected body error: %#v", bodyErrors)
	}
}

func TestNormalizeReorderWorkoutPlanDayExercisesRequest_RejectsMixedPayload(t *testing.T) {
	_, errorsMap := normalizeReorderWorkoutPlanDayExercisesRequest(ReorderWorkoutPlanDayExercisesRequest{
		Items: []ReorderWorkoutPlanDayExerciseItemRequest{{ID: 1, OrderIndex: 1}},
		Order: []int64{1},
	})

	bodyErrors := errorsMap["body"]
	if len(bodyErrors) != 1 || bodyErrors[0] != "Provide either items or order, not both" {
		t.Fatalf("unexpected errors: %#v", errorsMap)
	}
}
