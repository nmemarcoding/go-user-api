package handlers

import (
	"database/sql"
	"log"
	"os"
	"testing"

	"github.com/joho/godotenv"

	"my-go-server/config"
)

var adminHappyPathUserID int64
var adminHappyPathEmail string
var runtimeHappyPathUserID int64
var runtimeHappyPathEmail string
var runtimeHappyPathWorkoutID int64
var runtimeHappyPathWorkoutExerciseID int64
var runtimeHappyPathWorkoutSetID int64
var runtimeHappyPathExerciseHistoryExerciseID int64

func TestMain(m *testing.M) {
	if config.DB == nil {
		_ = godotenv.Load("../.env")
		config.ConnectDB()
	}

	loadHappyPathAdminIdentity()
	loadHappyPathRuntimeIdentity()
	loadHappyPathExerciseHistoryIdentity()

	code := m.Run()

	if config.DB != nil {
		if err := config.DB.Close(); err != nil {
			log.Printf("failed to close test DB: %v", err)
		}
	}

	os.Exit(code)
}

func loadHappyPathAdminIdentity() {
	row := config.DB.QueryRow(`
		SELECT u.id, u.email
		FROM users u
		JOIN roles r ON r.id = u.role_id
		WHERE LOWER(r.code) = 'admin'
		ORDER BY u.id
		LIMIT 1
	`)

	var id int64
	var email string
	if err := row.Scan(&id, &email); err != nil {
		if err == sql.ErrNoRows {
			log.Fatal("no admin user found for happy-path tests")
		}
		log.Fatalf("failed to load admin user for happy-path tests: %v", err)
	}

	adminHappyPathUserID = id
	adminHappyPathEmail = email
}

func loadHappyPathRuntimeIdentity() {
	row := config.DB.QueryRow(`
		SELECT ws.id, u.id, u.email, we.id, s.id
		FROM workout_sessions ws
		JOIN users u ON u.id = ws.user_id
		JOIN workout_session_exercises we ON we.workout_session_id = ws.id
		JOIN workout_session_sets s ON s.workout_session_exercise_id = we.id
		WHERE ws.status = 'in_progress'
		ORDER BY ws.updated_at DESC, ws.id DESC, we.order_index ASC, s.is_completed DESC, s.set_number ASC, s.id ASC
		LIMIT 1
	`)

	var workoutID int64
	var id int64
	var email string
	var workoutExerciseID int64
	var workoutSetID int64
	if err := row.Scan(&workoutID, &id, &email, &workoutExerciseID, &workoutSetID); err != nil {
		if err == sql.ErrNoRows {
			log.Fatal("no runtime workout user found for happy-path tests")
		}
		log.Fatalf("failed to load runtime workout user for happy-path tests: %v", err)
	}

	runtimeHappyPathWorkoutID = workoutID
	runtimeHappyPathUserID = id
	runtimeHappyPathEmail = email
	runtimeHappyPathWorkoutExerciseID = workoutExerciseID
	runtimeHappyPathWorkoutSetID = workoutSetID
}

func loadHappyPathExerciseHistoryIdentity() {
	row := config.DB.QueryRow(`
		SELECT uepr.exercise_id
		FROM user_exercise_personal_records uepr
		WHERE uepr.user_id = ?
		ORDER BY uepr.achieved_at DESC, uepr.id DESC
		LIMIT 1
	`, runtimeHappyPathUserID)

	var exerciseID int64
	if err := row.Scan(&exerciseID); err == nil {
		runtimeHappyPathExerciseHistoryExerciseID = exerciseID
		return
	} else if err != sql.ErrNoRows {
		log.Fatalf("failed to load personal-record fixture for happy-path tests: %v", err)
	}

	row = config.DB.QueryRow(`
		SELECT wse.exercise_id
		FROM workout_sessions ws
		JOIN workout_session_exercises wse ON wse.workout_session_id = ws.id
		JOIN workout_session_sets wss ON wss.workout_session_exercise_id = wse.id
		WHERE ws.user_id = ?
		  AND wss.is_completed = 1
		  AND wss.completed_at IS NOT NULL
		GROUP BY wse.exercise_id
		ORDER BY MAX(wss.completed_at) DESC, MAX(wss.id) DESC
		LIMIT 1
	`, runtimeHappyPathUserID)

	if err := row.Scan(&exerciseID); err != nil {
		if err == sql.ErrNoRows {
			log.Fatal("no completed exercise history found for happy-path tests")
		}
		log.Fatalf("failed to load exercise history fixture for happy-path tests: %v", err)
	}

	runtimeHappyPathExerciseHistoryExerciseID = exerciseID
}
