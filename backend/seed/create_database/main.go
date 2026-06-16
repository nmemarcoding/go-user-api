package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strings"

	_ "github.com/go-sql-driver/mysql"
	"github.com/joho/godotenv"
)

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

	schemaPath := filepath.Join(repoRoot, "backend", "seed", "create_database", "workout_app_schema.sql")
	schemaSQL := renderSchema(readFile(schemaPath), dbName)

	adminDB, err := openAdminDB(dbHost, dbPort, dbUser, dbPassword)
	if err != nil {
		log.Fatalf("open admin db: %v", err)
	}
	defer adminDB.Close()

	log.Printf("creating database and schema for %s", dbName)
	if err := execSQLStatements(adminDB, schemaSQL); err != nil {
		log.Fatalf("create schema: %v", err)
	}

	log.Println("database schema created successfully.")
}

func findRepoRoot() (string, error) {
	cwd, err := os.Getwd()
	if err != nil {
		return "", err
	}
	dir := cwd
	for i := 0; i < 5; i++ {
		if _, err := os.Stat(filepath.Join(dir, "backend", "seed", "create_database", "workout_app_schema.sql")); err == nil {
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

func renderSchema(sqlText, dbName string) string {
	sqlText = strings.ReplaceAll(sqlText, "__DB_NAME_FROM_ENV__", dbName)
	sqlText = strings.ReplaceAll(sqlText, "`workout_app`", "`"+dbName+"`")
	sqlText = strings.ReplaceAll(sqlText, "DROP DATABASE IF EXISTS workout_app;", "DROP DATABASE IF EXISTS "+dbName+";")
	sqlText = strings.ReplaceAll(sqlText, "CREATE DATABASE workout_app", "CREATE DATABASE "+dbName)
	sqlText = strings.ReplaceAll(sqlText, "USE workout_app;", "USE "+dbName+";")
	return sqlText
}

func openAdminDB(host, port, user, pass string) (*sql.DB, error) {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/?parseTime=true&charset=utf8mb4,utf8&loc=UTC", user, pass, host, port)
	return sql.Open("mysql", dsn)
}

func readFile(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		log.Fatalf("read %s: %v", path, err)
	}
	return string(data)
}

func execSQLStatements(db *sql.DB, sqlText string) error {
	sqlText = strings.ReplaceAll(sqlText, "\r\n", "\n")
	lines := strings.Split(sqlText, "\n")
	var builder strings.Builder
	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" || strings.HasPrefix(trimmed, "--") || strings.HasPrefix(trimmed, "/*") {
			continue
		}
		builder.WriteString(line)
		builder.WriteByte('\n')
	}

	statements := strings.Split(builder.String(), ";")
	for _, statement := range statements {
		stmt := strings.TrimSpace(statement)
		if stmt == "" {
			continue
		}
		if _, err := db.Exec(stmt); err != nil {
			return err
		}
	}
	return nil
}
