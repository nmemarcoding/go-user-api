# Repository Guidelines

## Project Structure & Module Organization
This repository is a small Go API with all application code under `backend/`. Use `backend/main.go` as the entrypoint, `backend/router/` for route registration, `backend/handlers/` for HTTP handlers, `backend/services/` for database-facing business logic, `backend/models/` for shared data types, `backend/middleware/` for auth middleware, `backend/config/` for database setup, and `backend/utils/` for helpers such as JWT generation. Keep new packages inside `backend/` unless there is a strong reason to split them out.

## Build, Test, and Development Commands
Run commands from `backend/`:

- `go run main.go`: starts the API on `http://localhost:8080`.
- `go build ./...`: compiles all packages and catches type errors.
- `go test ./...`: runs the full test suite.
- `go fmt ./...`: formats Go files with the standard formatter.

Before starting the server, copy `backend/.env.example` to `backend/.env` and fill in MySQL and JWT settings.

## Coding Style & Naming Conventions
Follow standard Go formatting and let `go fmt` decide indentation and spacing. Keep package names short and lowercase, exported identifiers in `PascalCase`, and unexported helpers in `camelCase`. Match existing handler and service naming such as `CreateUser`, `GetUsers`, and `GetUserByEmail`. Prefer small handlers that validate input, delegate to `services`, and return JSON responses.

## Testing Guidelines
There are no committed `*_test.go` files yet, so new features should add tests alongside the package they cover. Use Go’s built-in `testing` package, favor table-driven tests, and name tests like `TestCreateUser_RejectsInvalidBody`. Run `go test ./...` before opening a PR. For handler tests, use `net/http/httptest` and avoid depending on a live database when a stub or test double is enough.
For backend tasks, after completing each task, start the API server and use `curl` to verify the changed functionality end-to-end before considering the work done. Include the key `curl` command or its result in your validation notes when relevant.
Do not touch MySQL directly unless the user explicitly asks for it. When direct DB execution is not requested, keep verification at the code, build, server, and `curl` levels.

## Commit & Pull Request Guidelines
Recent commits use short, imperative subjects such as `Add .env.example template`. Keep commit messages concise, present tense, and focused on one change. PRs should include a clear summary, note any env or schema changes, list manual or automated test coverage, and include sample request/response payloads when API behavior changes.

## Security & Configuration Tips
Do not commit `backend/.env` or real credentials. Validate any change touching auth, JWT handling, or database access carefully, since this service exposes protected routes under middleware.
