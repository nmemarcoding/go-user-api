package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"my-go-server/config"
)

type UserExerciseStatsListOptions struct {
	Search  string
	Page    int
	PerPage int
}

type UserExerciseStatsListResult struct {
	Items      []UserExerciseStatsListItem `json:"items"`
	Total      int                         `json:"total"`
	Page       int                         `json:"page"`
	PerPage    int                         `json:"per_page"`
	TotalPages int                         `json:"total_pages"`
}

type UserExerciseStatsListItem struct {
	Exercise                ExerciseCatalogItem `json:"exercise"`
	LastWeightValue         *float64            `json:"last_weight_value,omitempty"`
	LastWeightUnit          string              `json:"last_weight_unit,omitempty"`
	LastReps                *uint16             `json:"last_reps,omitempty"`
	PersonalBestWeightValue *float64            `json:"personal_best_weight_value,omitempty"`
	PersonalBestWeightUnit  string              `json:"personal_best_weight_unit,omitempty"`
	PersonalBestReps        *uint16             `json:"personal_best_reps,omitempty"`
	UpdatedAt               time.Time           `json:"updated_at"`
}

func ListUserExerciseStats(userID int64, opts UserExerciseStatsListOptions) (UserExerciseStatsListResult, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return UserExerciseStatsListResult{}, ErrUserNotFound
		}
		return UserExerciseStatsListResult{}, err
	}
	if !user.IsActive {
		return UserExerciseStatsListResult{}, ErrUserInactive
	}

	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	return listUserExerciseStats(userID, opts)
}

func listUserExerciseStats(userID int64, opts UserExerciseStatsListOptions) (UserExerciseStatsListResult, error) {
	whereClauses := []string{"ues.user_id = ?"}
	args := []any{userID}

	if trimmed := strings.TrimSpace(opts.Search); trimmed != "" {
		whereClauses = append(whereClauses, "(LOWER(e.name) LIKE ? OR LOWER(e.slug) LIKE ?)")
		searchTerm := "%" + strings.ToLower(trimmed) + "%"
		args = append(args, searchTerm, searchTerm)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	countQuery := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM user_exercise_stats ues
		JOIN exercises e ON e.id = ues.exercise_id
		WHERE %s
	`, whereSQL)

	var total int
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return UserExerciseStatsListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	rows, err := config.DB.Query(fmt.Sprintf(`
		SELECT
			e.id,
			e.name,
			e.slug,
			COALESCE(e.description, ''),
			COALESCE(e.instructions, ''),
			e.primary_muscle_group_id,
			mg.code,
			mg.name,
			e.equipment_type_id,
			e.difficulty_level_id,
			e.is_active,
			e.created_at,
			e.updated_at,
			thumb.url,
			thumb.media_type,
			thumb.sort_order,
			ues.last_weight_value,
			ues.last_weight_unit,
			ues.last_reps,
			ues.personal_best_weight_value,
			ues.personal_best_weight_unit,
			ues.personal_best_reps,
			ues.updated_at
		FROM user_exercise_stats ues
		JOIN exercises e ON e.id = ues.exercise_id
		JOIN muscle_groups mg ON mg.id = e.primary_muscle_group_id
		LEFT JOIN (
			SELECT em.exercise_id, em.url, em.media_type, em.sort_order
			FROM exercise_media em
			JOIN (
				SELECT exercise_id, MIN(sort_order) AS sort_order
				FROM exercise_media
				GROUP BY exercise_id
			) first_media ON first_media.exercise_id = em.exercise_id AND first_media.sort_order = em.sort_order
		) thumb ON thumb.exercise_id = e.id
		WHERE %s
		ORDER BY ues.updated_at DESC, e.name ASC, e.id ASC
		LIMIT ? OFFSET ?
	`, whereSQL), queryArgs...)
	if err != nil {
		return UserExerciseStatsListResult{}, err
	}
	defer rows.Close()

	items := make([]UserExerciseStatsListItem, 0)
	for rows.Next() {
		var item UserExerciseStatsListItem
		var description string
		var instructions string
		var equipmentTypeID sql.NullInt64
		var difficultyLevelID sql.NullInt64
		var thumbnailURL sql.NullString
		var thumbnailMediaType sql.NullString
		var thumbnailSortOrder sql.NullInt64
		var lastWeightValue sql.NullFloat64
		var lastWeightUnit sql.NullString
		var lastReps sql.NullInt64
		var pbWeightValue sql.NullFloat64
		var pbWeightUnit sql.NullString
		var pbReps sql.NullInt64

		if err := rows.Scan(
			&item.Exercise.ID,
			&item.Exercise.Name,
			&item.Exercise.Slug,
			&description,
			&instructions,
			&item.Exercise.PrimaryMuscleGroupID,
			&item.Exercise.PrimaryMuscleGroup.Code,
			&item.Exercise.PrimaryMuscleGroup.Name,
			&equipmentTypeID,
			&difficultyLevelID,
			&item.Exercise.IsActive,
			&item.Exercise.CreatedAt,
			&item.Exercise.UpdatedAt,
			&thumbnailURL,
			&thumbnailMediaType,
			&thumbnailSortOrder,
			&lastWeightValue,
			&lastWeightUnit,
			&lastReps,
			&pbWeightValue,
			&pbWeightUnit,
			&pbReps,
			&item.UpdatedAt,
		); err != nil {
			return UserExerciseStatsListResult{}, err
		}

		item.Exercise.PrimaryMuscleGroup.ID = item.Exercise.PrimaryMuscleGroupID
		item.Exercise.Description = description
		item.Exercise.Instructions = instructions

		if equipmentTypeID.Valid {
			value := equipmentTypeID.Int64
			item.Exercise.EquipmentTypeID = &value
		}
		if difficultyLevelID.Valid {
			value := difficultyLevelID.Int64
			item.Exercise.DifficultyLevelID = &value
		}
		if thumbnailURL.Valid {
			sortOrder := 0
			if thumbnailSortOrder.Valid {
				sortOrder = int(thumbnailSortOrder.Int64)
			}
			item.Exercise.Thumbnail = &ExerciseCatalogThumbnail{
				URL:       thumbnailURL.String,
				MediaType: thumbnailMediaType.String,
				SortOrder: sortOrder,
			}
		}
		if lastWeightValue.Valid {
			value := lastWeightValue.Float64
			item.LastWeightValue = &value
		}
		if lastWeightUnit.Valid {
			item.LastWeightUnit = lastWeightUnit.String
		}
		if lastReps.Valid && lastReps.Int64 > 0 {
			value := uint16(lastReps.Int64)
			item.LastReps = &value
		}
		if pbWeightValue.Valid {
			value := pbWeightValue.Float64
			item.PersonalBestWeightValue = &value
		}
		if pbWeightUnit.Valid {
			item.PersonalBestWeightUnit = pbWeightUnit.String
		}
		if pbReps.Valid && pbReps.Int64 > 0 {
			value := uint16(pbReps.Int64)
			item.PersonalBestReps = &value
		}

		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return UserExerciseStatsListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return UserExerciseStatsListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}
