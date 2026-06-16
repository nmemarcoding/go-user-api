-- Workout App - Production Ready MySQL Schema
-- Generated as a single runnable file
-- Target: MySQL 8+
-- Database name is injected by backend/seed/create_database/main.go from backend/.env (DB_NAME).

-- Old hardcoded example:
-- DROP DATABASE IF EXISTS workout_app;
-- CREATE DATABASE workout_app
--   CHARACTER SET utf8mb4
--   COLLATE utf8mb4_unicode_ci;
-- USE workout_app;

DROP DATABASE IF EXISTS __DB_NAME_FROM_ENV__;
CREATE DATABASE __DB_NAME_FROM_ENV__
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE __DB_NAME_FROM_ENV__;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =========================================================
-- 1. AUTH / USERS
-- =========================================================

CREATE TABLE roles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB;

CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    role_id BIGINT UNSIGNED NOT NULL DEFAULT 1,
    password_hash VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    email_verified_at DATETIME NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role_id (role_id),
    CONSTRAINT fk_users_role
        FOREIGN KEY (role_id) REFERENCES roles(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE user_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    refresh_token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used_at DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_user_sessions_user_id (user_id),
    KEY idx_user_sessions_expires_at (expires_at),
    CONSTRAINT fk_user_sessions_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE password_resets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_password_resets_user_id (user_id),
    KEY idx_password_resets_expires_at (expires_at),
    CONSTRAINT fk_password_resets_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE email_verification_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    revoked_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_email_verification_tokens_user_id (user_id),
    KEY idx_email_verification_tokens_expires_at (expires_at),
    CONSTRAINT fk_email_verification_tokens_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 2. PROFILE / BODY TRACKING
-- =========================================================

CREATE TABLE user_profiles (
    user_id BIGINT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    height_value DECIMAL(5,2) NOT NULL,
    height_unit VARCHAR(20) NOT NULL DEFAULT 'cm',
    current_weight_value DECIMAL(6,2) NULL,
    current_weight_unit VARCHAR(20) NOT NULL DEFAULT 'kg',
    goal_weight_value DECIMAL(6,2) NULL,
    goal_weight_unit VARCHAR(20) NOT NULL DEFAULT 'kg',
    date_of_birth DATE NULL,
    sex VARCHAR(20) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_user_profiles_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE user_weight_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    weight_value DECIMAL(6,2) NOT NULL,
    weight_unit VARCHAR(20) NOT NULL DEFAULT 'kg',
    recorded_on DATE NOT NULL,
    note VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_user_weight_logs_user_id (user_id),
    KEY idx_user_weight_logs_user_recorded_on (user_id, recorded_on),
    CONSTRAINT fk_user_weight_logs_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE user_body_measurement_types (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_body_measurement_types_code (code),
    UNIQUE KEY uq_user_body_measurement_types_name (name)
) ENGINE=InnoDB;

CREATE TABLE user_body_measurements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    measurement_type_id BIGINT UNSIGNED NOT NULL,
    value DECIMAL(7,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    recorded_on DATE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_user_body_measurements_user_id (user_id),
    KEY idx_user_body_measurements_type_id (measurement_type_id),
    KEY idx_user_body_measurements_user_recorded_on (user_id, recorded_on),
    CONSTRAINT fk_user_body_measurements_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_body_measurements_type
        FOREIGN KEY (measurement_type_id) REFERENCES user_body_measurement_types(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 3. EXERCISE CATALOG
-- =========================================================

CREATE TABLE muscle_groups (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_muscle_groups_code (code),
    UNIQUE KEY uq_muscle_groups_name (name)
) ENGINE=InnoDB;

CREATE TABLE equipment_types (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_equipment_types_code (code),
    UNIQUE KEY uq_equipment_types_name (name)
) ENGINE=InnoDB;

CREATE TABLE exercise_difficulty_levels (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_exercise_difficulty_levels_code (code),
    UNIQUE KEY uq_exercise_difficulty_levels_name (name)
) ENGINE=InnoDB;

CREATE TABLE exercises (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL,
    description TEXT NULL,
    instructions TEXT NULL,
    primary_muscle_group_id BIGINT UNSIGNED NOT NULL,
    equipment_type_id BIGINT UNSIGNED NULL,
    difficulty_level_id BIGINT UNSIGNED NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_exercises_name (name),
    UNIQUE KEY uq_exercises_slug (slug),
    KEY idx_exercises_primary_muscle_group_id (primary_muscle_group_id),
    KEY idx_exercises_equipment_type_id (equipment_type_id),
    KEY idx_exercises_difficulty_level_id (difficulty_level_id),
    CONSTRAINT fk_exercises_primary_muscle_group
        FOREIGN KEY (primary_muscle_group_id) REFERENCES muscle_groups(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,
    CONSTRAINT fk_exercises_equipment_type
        FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT,
    CONSTRAINT fk_exercises_difficulty_level
        FOREIGN KEY (difficulty_level_id) REFERENCES exercise_difficulty_levels(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE exercise_muscle_groups (
    exercise_id BIGINT UNSIGNED NOT NULL,
    muscle_group_id BIGINT UNSIGNED NOT NULL,
    role VARCHAR(30) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (exercise_id, muscle_group_id, role),
    KEY idx_exercise_muscle_groups_muscle_group_id (muscle_group_id),
    CONSTRAINT fk_exercise_muscle_groups_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_exercise_muscle_groups_muscle_group
        FOREIGN KEY (muscle_group_id) REFERENCES muscle_groups(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE exercise_media (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    exercise_id BIGINT UNSIGNED NOT NULL,
    media_type VARCHAR(30) NOT NULL,
    url VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_exercise_media_exercise_id (exercise_id),
    KEY idx_exercise_media_exercise_sort (exercise_id, sort_order),
    CONSTRAINT fk_exercise_media_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 4. PLAN TEMPLATES
-- =========================================================

CREATE TABLE plan_categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_plan_categories_code (code),
    UNIQUE KEY uq_plan_categories_name (name)
) ENGINE=InnoDB;

CREATE TABLE workout_plans (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    days_per_week TINYINT UNSIGNED NOT NULL,
    description TEXT NULL,
    difficulty_level_id BIGINT UNSIGNED NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_plans_slug (slug),
    KEY idx_workout_plans_category_id (category_id),
    KEY idx_workout_plans_days_per_week (days_per_week),
    KEY idx_workout_plans_difficulty_level_id (difficulty_level_id),
    CONSTRAINT fk_workout_plans_category
        FOREIGN KEY (category_id) REFERENCES plan_categories(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_plans_difficulty_level
        FOREIGN KEY (difficulty_level_id) REFERENCES exercise_difficulty_levels(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE workout_plan_days (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    workout_plan_id BIGINT UNSIGNED NOT NULL,
    day_number TINYINT UNSIGNED NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_plan_days_plan_day_number (workout_plan_id, day_number),
    CONSTRAINT fk_workout_plan_days_plan
        FOREIGN KEY (workout_plan_id) REFERENCES workout_plans(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE workout_plan_day_exercises (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    workout_plan_day_id BIGINT UNSIGNED NOT NULL,
    exercise_id BIGINT UNSIGNED NOT NULL,
    order_index INT NOT NULL,
    notes TEXT NULL,
    default_rest_seconds INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_plan_day_exercises_day_order (workout_plan_day_id, order_index),
    KEY idx_workout_plan_day_exercises_exercise_id (exercise_id),
    CONSTRAINT fk_workout_plan_day_exercises_day
        FOREIGN KEY (workout_plan_day_id) REFERENCES workout_plan_days(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_plan_day_exercises_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE workout_plan_day_exercise_sets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    workout_plan_day_exercise_id BIGINT UNSIGNED NOT NULL,
    set_number TINYINT UNSIGNED NOT NULL,
    target_reps_min SMALLINT UNSIGNED NULL,
    target_reps_max SMALLINT UNSIGNED NULL,
    target_weight_value DECIMAL(7,2) NULL,
    target_weight_unit VARCHAR(20) NULL,
    rest_seconds INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_plan_day_exercise_sets_exercise_set (workout_plan_day_exercise_id, set_number),
    CONSTRAINT fk_workout_plan_day_exercise_sets_plan_exercise
        FOREIGN KEY (workout_plan_day_exercise_id) REFERENCES workout_plan_day_exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 5. SCHEDULING / USER PLAN SELECTION
-- =========================================================

CREATE TABLE weekdays (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(10) NOT NULL,
    name VARCHAR(20) NOT NULL,
    sort_order TINYINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_weekdays_code (code),
    UNIQUE KEY uq_weekdays_name (name),
    UNIQUE KEY uq_weekdays_sort_order (sort_order)
) ENGINE=InnoDB;

CREATE TABLE user_plan_enrollments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    workout_plan_id BIGINT UNSIGNED NOT NULL,
    status VARCHAR(20) NOT NULL,
    started_on DATE NOT NULL,
    ended_on DATE NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_user_plan_enrollments_user_id (user_id),
    KEY idx_user_plan_enrollments_plan_id (workout_plan_id),
    KEY idx_user_plan_enrollments_user_status (user_id, status),
    CONSTRAINT fk_user_plan_enrollments_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_plan_enrollments_plan
        FOREIGN KEY (workout_plan_id) REFERENCES workout_plans(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE user_plan_schedule_days (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_plan_enrollment_id BIGINT UNSIGNED NOT NULL,
    workout_plan_day_id BIGINT UNSIGNED NOT NULL,
    weekday_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_plan_schedule_days_enrollment_plan_day (user_plan_enrollment_id, workout_plan_day_id),
    UNIQUE KEY uq_user_plan_schedule_days_enrollment_weekday (user_plan_enrollment_id, weekday_id),
    KEY idx_user_plan_schedule_days_plan_day_id (workout_plan_day_id),
    KEY idx_user_plan_schedule_days_weekday_id (weekday_id),
    CONSTRAINT fk_user_plan_schedule_days_enrollment
        FOREIGN KEY (user_plan_enrollment_id) REFERENCES user_plan_enrollments(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_plan_schedule_days_plan_day
        FOREIGN KEY (workout_plan_day_id) REFERENCES workout_plan_days(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_plan_schedule_days_weekday
        FOREIGN KEY (weekday_id) REFERENCES weekdays(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 6. WORKOUT EXECUTION / HISTORY
-- =========================================================

CREATE TABLE workout_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    user_plan_enrollment_id BIGINT UNSIGNED NULL,
    workout_plan_day_id BIGINT UNSIGNED NULL,
    scheduled_weekday_id BIGINT UNSIGNED NULL,
    status VARCHAR(20) NOT NULL,
    started_at DATETIME NOT NULL,
    completed_at DATETIME NULL,
    duration_seconds INT UNSIGNED NULL,
    total_volume DECIMAL(12,2) NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_workout_sessions_user_id (user_id),
    KEY idx_workout_sessions_enrollment_id (user_plan_enrollment_id),
    KEY idx_workout_sessions_plan_day_id (workout_plan_day_id),
    KEY idx_workout_sessions_started_at (started_at),
    CONSTRAINT fk_workout_sessions_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_sessions_enrollment
        FOREIGN KEY (user_plan_enrollment_id) REFERENCES user_plan_enrollments(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_sessions_plan_day
        FOREIGN KEY (workout_plan_day_id) REFERENCES workout_plan_days(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_sessions_weekday
        FOREIGN KEY (scheduled_weekday_id) REFERENCES weekdays(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE workout_session_exercises (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    workout_session_id BIGINT UNSIGNED NOT NULL,
    exercise_id BIGINT UNSIGNED NOT NULL,
    source_plan_day_exercise_id BIGINT UNSIGNED NULL,
    order_index INT NOT NULL,
    exercise_name_snapshot VARCHAR(150) NOT NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_session_exercises_session_order (workout_session_id, order_index),
    KEY idx_workout_session_exercises_exercise_id (exercise_id),
    KEY idx_workout_session_exercises_source_plan_day_exercise_id (source_plan_day_exercise_id),
    CONSTRAINT fk_workout_session_exercises_session
        FOREIGN KEY (workout_session_id) REFERENCES workout_sessions(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_session_exercises_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_session_exercises_source_plan_day_exercise
        FOREIGN KEY (source_plan_day_exercise_id) REFERENCES workout_plan_day_exercises(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE workout_session_sets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    workout_session_exercise_id BIGINT UNSIGNED NOT NULL,
    source_plan_set_id BIGINT UNSIGNED NULL,
    set_number TINYINT UNSIGNED NOT NULL,
    target_reps_min SMALLINT UNSIGNED NULL,
    target_reps_max SMALLINT UNSIGNED NULL,
    actual_reps SMALLINT UNSIGNED NULL,
    target_weight_value DECIMAL(7,2) NULL,
    target_weight_unit VARCHAR(20) NULL,
    actual_weight_value DECIMAL(7,2) NULL,
    actual_weight_unit VARCHAR(20) NULL,
    rest_seconds_planned INT UNSIGNED NULL,
    rest_seconds_actual INT UNSIGNED NULL,
    is_completed TINYINT(1) NOT NULL DEFAULT 0,
    completed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_workout_session_sets_exercise_set (workout_session_exercise_id, set_number),
    KEY idx_workout_session_sets_source_plan_set_id (source_plan_set_id),
    KEY idx_workout_session_sets_completed_at (completed_at),
    CONSTRAINT fk_workout_session_sets_session_exercise
        FOREIGN KEY (workout_session_exercise_id) REFERENCES workout_session_exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_workout_session_sets_source_plan_set
        FOREIGN KEY (source_plan_set_id) REFERENCES workout_plan_day_exercise_sets(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 7. PERFORMANCE / SMART TRACKING
-- =========================================================

CREATE TABLE user_exercise_stats (
    user_id BIGINT UNSIGNED NOT NULL,
    exercise_id BIGINT UNSIGNED NOT NULL,
    last_completed_session_set_id BIGINT UNSIGNED NULL,
    last_weight_value DECIMAL(7,2) NULL,
    last_weight_unit VARCHAR(20) NULL,
    last_reps SMALLINT UNSIGNED NULL,
    personal_best_weight_value DECIMAL(7,2) NULL,
    personal_best_weight_unit VARCHAR(20) NULL,
    personal_best_reps SMALLINT UNSIGNED NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, exercise_id),
    KEY idx_user_exercise_stats_exercise_id (exercise_id),
    KEY idx_user_exercise_stats_last_completed_session_set_id (last_completed_session_set_id),
    CONSTRAINT fk_user_exercise_stats_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_exercise_stats_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_exercise_stats_last_session_set
        FOREIGN KEY (last_completed_session_set_id) REFERENCES workout_session_sets(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE user_exercise_personal_records (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    exercise_id BIGINT UNSIGNED NOT NULL,
    record_type VARCHAR(50) NOT NULL,
    value DECIMAL(12,2) NOT NULL,
    unit VARCHAR(20) NULL,
    achieved_at DATETIME NOT NULL,
    workout_session_set_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_user_exercise_personal_records_user_id (user_id),
    KEY idx_user_exercise_personal_records_exercise_id (exercise_id),
    KEY idx_user_exercise_personal_records_record_type (record_type),
    CONSTRAINT fk_user_exercise_personal_records_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_exercise_personal_records_exercise
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT,
    CONSTRAINT fk_user_exercise_personal_records_session_set
        FOREIGN KEY (workout_session_set_id) REFERENCES workout_session_sets(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- =========================================================
-- 8. SUPPORT / PRODUCTION
-- =========================================================

CREATE TABLE audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(100) NOT NULL,
    metadata_json JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_audit_logs_user_id (user_id),
    KEY idx_audit_logs_entity (entity_type, entity_id),
    KEY idx_audit_logs_action (action),
    CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE SET NULL
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE app_settings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_app_settings_setting_key (setting_key)
) ENGINE=InnoDB;

CREATE TABLE notifications (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_notifications_user_id (user_id),
    KEY idx_notifications_user_is_read (user_id, is_read),
    KEY idx_notifications_created_at (created_at),
    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE RESTRICT
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- Use backend/seed/create_database/main.go to create the database and tables.
-- Use backend/seed/seed_data/main.go to load the JSON seed files.
