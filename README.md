# Go User API

A clean, production-ready RESTful API built with **Go** for user management and authentication. Features JWT-based auth, bcrypt password hashing, and a well-structured layered architecture.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Database Setup](#database-setup)
  - [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
  - [Register a User](#register-a-user)
  - [Login](#login)
  - [Get All Users](#get-all-users)
- [Environment Variables](#environment-variables)
- [License](#license)

---

## Features

- **User Registration** — Create new accounts with email and password
- **Secure Authentication** — Login with JWT token generation (24-hour expiry)
- **Password Hashing** — All passwords are hashed with bcrypt before storage
- **Protected Routes** — Middleware-based JWT verification for guarded endpoints
- **Duplicate Email Detection** — Returns a clear error if the email already exists
- **Clean Architecture** — Organized into handlers, services, models, middleware, config, and utils

---

## Tech Stack

| Technology | Purpose |
|---|---|
| [Go](https://go.dev/) | Core language |
| [Chi](https://github.com/go-chi/chi) | Lightweight HTTP router |
| [MySQL](https://www.mysql.com/) | Relational database |
| [golang-jwt](https://github.com/golang-jwt/jwt) | JWT token generation & validation |
| [bcrypt](https://pkg.go.dev/golang.org/x/crypto/bcrypt) | Password hashing |
| [godotenv](https://github.com/joho/godotenv) | Environment variable management |

---

## Project Structure

```
.
├── main.go                  # Application entry point
├── config/
│   └── db.go                # MySQL database connection
├── handlers/
│   ├── auth_handler.go      # Login handler
│   └── user_handler.go      # User registration & listing handlers
├── middleware/
│   └── auth_middleware.go   # JWT authentication middleware
├── models/
│   └── user.go              # User data model
├── router/
│   └── router.go            # Route definitions (public & protected)
├── services/
│   └── user_service.go      # Database query logic
├── utils/
│   └── jwt.go               # JWT token generation & custom claims
├── .env.example             # Environment variable template
├── go.mod                   # Go module definition
└── go.sum                   # Dependency checksums
```

---

## Getting Started

### Prerequisites

- **Go** 1.21 or higher — [Install Go](https://go.dev/dl/)
- **MySQL** 5.7 or higher — [Install MySQL](https://dev.mysql.com/downloads/)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/nmemarcoding/go-user-api.git
   cd go-user-api
   ```

2. **Install dependencies**

   ```bash
   go mod download
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Open `.env` and fill in your MySQL credentials and a secure JWT secret.

### Database Setup

Create the MySQL database and users table:

```sql
CREATE DATABASE IF NOT EXISTS myapp;

USE myapp;

CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL
);
```

### Running the Server

```bash
go run main.go
```

The server will start at **http://localhost:8080**.

---

## API Endpoints

### Register a User

```
POST /users
```

**Request Body:**

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "your_password"
}
```

**Response** `201 Created`:

```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com"
}
```

---

### Login

```
POST /login
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "your_password"
}
```

**Response** `200 OK`:

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com"
  }
}
```

---

### Get All Users

```
GET /users
```

**Headers:**

```
Authorization: Bearer <your_jwt_token>
```

**Response** `200 OK`:

```json
[
  {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com"
  }
]
```

> ⚠️ This is a **protected route** — a valid JWT token is required in the `Authorization` header.

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `8080` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `your_password` |
| `DB_HOST` | MySQL host | `127.0.0.1` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | MySQL database name | `myapp` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_jwt_secret_here` |

See [`.env.example`](.env.example) for a ready-to-use template.

---

## License

This project is open source and available under the [MIT License](LICENSE).