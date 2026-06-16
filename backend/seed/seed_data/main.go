package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strings"

	_ "github.com/go-sql-driver/mysql"
	"github.com/joho/godotenv"
)

var seedTableOrder = []string{
	"roles",
	"weekdays",
	"plan_categories",
	"muscle_groups",
	"equipment_types",
	"exercise_difficulty_levels",
	"user_body_measurement_types",
	"app_settings",
	"users",
	"user_profiles",
	"user_weight_logs",
	"user_body_measurements",
	"exercises",
	"exercise_muscle_groups",
	"exercise_media",
	"workout_plans",
	"workout_plan_days",
	"workout_plan_day_exercises",
	"workout_plan_day_exercise_sets",
	"user_plan_enrollments",
	"user_plan_schedule_days",
	"workout_sessions",
	"workout_session_exercises",
	"workout_session_sets",
	"user_exercise_stats",
	"user_exercise_personal_records",
}

var seedFiles = []string{
	"lookups.json",
	"app_seed.json",
	"exercises_with_gif_urls.json",
	"plans_seed.json",
	"runtime_seed.json",
}

func main() {
	repoRoot, err := findRepoRoot()
	if err != nil {
		log.Fatalf("find repo root: %v", err)
	}

	envPath := filepath.Join(repoRoot, "backend", ".env")
	if err := godotenv.Load(envPath); err != nil {
		log.Printf("warning: could not load %s: %v", envPath, err)
	}

	dbUser := os.Getenv("DB_USER")
	dbPassword := os.Getenv("DB_PASSWORD")
	dbHost := os.Getenv("DB_HOST")
	dbPort := os.Getenv("DB_PORT")
	dbName := os.Getenv("DB_NAME")
	if dbUser == "" || dbPassword == "" || dbHost == "" || dbPort == "" || dbName == "" {
		log.Fatal("missing DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, or DB_NAME")
	}

	seedDir := filepath.Join(repoRoot, "backend", "seed", "seed_data")
	dump, err := loadSeedFiles(seedDir, seedFiles)
	if err != nil {
		log.Fatalf("load seed files: %v", err)
	}

	db, err := openDB(dbHost, dbPort, dbUser, dbPassword, dbName)
	if err != nil {
		log.Fatalf("open db: %v", err)
	}
	defer db.Close()

	tx, err := db.Begin()
	if err != nil {
		log.Fatalf("begin tx: %v", err)
	}
	defer func() {
		_ = tx.Rollback()
	}()

	if _, err := tx.Exec("SET FOREIGN_KEY_CHECKS = 0"); err != nil {
		log.Fatalf("disable foreign keys: %v", err)
	}

	for _, table := range seedTableOrder {
		rows := dump[table]
		if len(rows) == 0 {
			continue
		}
		if err := insertRows(tx, table, rows); err != nil {
			log.Fatalf("seed %s: %v", table, err)
		}
	}

	if _, err := tx.Exec("SET FOREIGN_KEY_CHECKS = 1"); err != nil {
		log.Fatalf("enable foreign keys: %v", err)
	}

	if err := tx.Commit(); err != nil {
		log.Fatalf("commit: %v", err)
	}

	log.Println("seed data loaded successfully.")
}

func findRepoRoot() (string, error) {
	cwd, err := os.Getwd()
	if err != nil {
		return "", err
	}
	dir := cwd
	for i := 0; i < 5; i++ {
		if _, err := os.Stat(filepath.Join(dir, "backend", "seed", "seed_data", "lookups.json")); err == nil {
			return dir, nil
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			break
		}
		dir = parent
	}
	return "", fmt.Errorf("could not find repo root from %s", cwd)
}

func loadSeedFiles(dir string, files []string) (map[string][][]any, error) {
	dump := make(map[string][][]any)
	for _, name := range files {
		path := filepath.Join(dir, name)
		part, err := loadSeedFile(path)
		if err != nil {
			return nil, err
		}
		for table, rows := range part {
			if len(rows) == 0 {
				continue
			}
			dump[table] = append(dump[table], rows...)
		}
	}
	return dump, nil
}

func loadSeedFile(path string) (map[string][][]any, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}

	dec := json.NewDecoder(bytes.NewReader(data))
	dec.UseNumber()

	var raw map[string]any
	if err := dec.Decode(&raw); err != nil {
		return nil, err
	}

	dump := make(map[string][][]any, len(raw))
	for table, value := range raw {
		rowsAny, ok := value.([]any)
		if !ok {
			continue
		}
		rows := make([][]any, 0, len(rowsAny))
		for _, rowAny := range rowsAny {
			rowSlice, ok := rowAny.([]any)
			if !ok {
				continue
			}
			row := make([]any, len(rowSlice))
			for i, v := range rowSlice {
				row[i] = normalizeJSONValue(v)
			}
			rows = append(rows, row)
		}
		dump[table] = rows
	}

	return dump, nil
}

func normalizeJSONValue(v any) any {
	switch x := v.(type) {
	case json.Number:
		s := x.String()
		if strings.ContainsAny(s, ".eE") {
			f, err := x.Float64()
			if err != nil {
				return s
			}
			return f
		}
		if i, err := x.Int64(); err == nil {
			return i
		}
		f, err := x.Float64()
		if err != nil {
			return s
		}
		return f
	case []any:
		out := make([]any, len(x))
		for i, item := range x {
			out[i] = normalizeJSONValue(item)
		}
		return out
	default:
		return v
	}
}

func openDB(host, port, user, pass, dbName string) (*sql.DB, error) {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?parseTime=true&charset=utf8mb4,utf8&loc=UTC", user, pass, host, port, dbName)
	return sql.Open("mysql", dsn)
}

func insertRows(exec rowExecutor, table string, rows [][]any) error {
	for _, row := range rows {
		if len(row) == 0 {
			continue
		}
		placeholders := strings.TrimRight(strings.Repeat("?,", len(row)), ",")
		query := fmt.Sprintf("INSERT INTO `%s` VALUES (%s)", table, placeholders)
		args := make([]any, len(row))
		copy(args, row)
		if _, err := exec.Exec(query, args...); err != nil {
			return err
		}
	}
	return nil
}

type rowExecutor interface {
	Exec(query string, args ...any) (sql.Result, error)
}
