package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"my-go-server/config"
)

type ExerciseCatalogListOptions struct {
	Search            string
	MuscleGroupID     *int64
	EquipmentTypeID   *int64
	DifficultyLevelID *int64
	IsActive          *bool
	Page              int
	PerPage           int
}

type ExerciseCatalogListResult struct {
	Items      []ExerciseCatalogItem
	Total      int
	Page       int
	PerPage    int
	TotalPages int
}

type ExerciseCatalogItem struct {
	ID                   int64                      `json:"id"`
	Name                 string                     `json:"name"`
	Slug                 string                     `json:"slug"`
	Description          string                     `json:"description,omitempty"`
	Instructions         string                     `json:"instructions,omitempty"`
	PrimaryMuscleGroupID int64                      `json:"primary_muscle_group_id"`
	PrimaryMuscleGroup   ExerciseCatalogMuscleGroup `json:"primary_muscle_group"`
	EquipmentTypeID      *int64                     `json:"equipment_type_id,omitempty"`
	DifficultyLevelID    *int64                     `json:"difficulty_level_id,omitempty"`
	IsActive             bool                       `json:"is_active"`
	Thumbnail            *ExerciseCatalogThumbnail  `json:"thumbnail,omitempty"`
	CreatedAt            time.Time                  `json:"created_at"`
	UpdatedAt            time.Time                  `json:"updated_at"`
}

type ExerciseCatalogMuscleGroup struct {
	ID   int64  `json:"id"`
	Code string `json:"code"`
	Name string `json:"name"`
}

type ExerciseCatalogThumbnail struct {
	URL       string `json:"url"`
	MediaType string `json:"media_type"`
	SortOrder int    `json:"sort_order"`
}

func ListExercises(opts ExerciseCatalogListOptions) (ExerciseCatalogListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}

	whereClauses := []string{"1 = 1"}
	args := []any{}

	if trimmed := strings.TrimSpace(opts.Search); trimmed != "" {
		whereClauses = append(whereClauses, "LOWER(e.name) LIKE ?")
		args = append(args, "%"+strings.ToLower(trimmed)+"%")
	}

	if opts.MuscleGroupID != nil {
		whereClauses = append(whereClauses, "e.primary_muscle_group_id = ?")
		args = append(args, *opts.MuscleGroupID)
	}

	if opts.EquipmentTypeID != nil {
		whereClauses = append(whereClauses, "e.equipment_type_id = ?")
		args = append(args, *opts.EquipmentTypeID)
	}

	if opts.DifficultyLevelID != nil {
		whereClauses = append(whereClauses, "e.difficulty_level_id = ?")
		args = append(args, *opts.DifficultyLevelID)
	}

	if opts.IsActive != nil {
		whereClauses = append(whereClauses, "e.is_active = ?")
		args = append(args, *opts.IsActive)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	countQuery := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM exercises e
		WHERE %s
	`, whereSQL)
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return ExerciseCatalogListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	query := fmt.Sprintf(`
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
			thumb.sort_order
		FROM exercises e
		INNER JOIN muscle_groups mg ON mg.id = e.primary_muscle_group_id
		LEFT JOIN (
			SELECT em.exercise_id, em.url, em.media_type, em.sort_order
			FROM exercise_media em
			INNER JOIN (
				SELECT exercise_id, MIN(sort_order) AS min_sort_order
				FROM exercise_media
				GROUP BY exercise_id
			) first_media
				ON first_media.exercise_id = em.exercise_id
				AND first_media.min_sort_order = em.sort_order
		) thumb ON thumb.exercise_id = e.id
		WHERE %s
		ORDER BY e.name ASC, e.id ASC
		LIMIT ? OFFSET ?
	`, whereSQL)

	rows, err := config.DB.Query(query, queryArgs...)
	if err != nil {
		return ExerciseCatalogListResult{}, err
	}
	defer rows.Close()

	items := make([]ExerciseCatalogItem, 0)
	for rows.Next() {
		item, err := scanExerciseCatalogRow(rows)
		if err != nil {
			return ExerciseCatalogListResult{}, err
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return ExerciseCatalogListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return ExerciseCatalogListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func ParseExerciseCatalogListOptions(query map[string][]string) (ExerciseCatalogListOptions, map[string][]string) {
	errorsMap := map[string][]string{}

	opts := ExerciseCatalogListOptions{}
	if raw := strings.TrimSpace(firstQueryValue(query, "search")); raw != "" {
		opts.Search = raw
	}

	if raw := strings.TrimSpace(firstQueryValue(query, "muscle_group_id")); raw != "" {
		parsed, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || parsed <= 0 {
			errorsMap["muscle_group_id"] = []string{"The muscle group id must be a positive integer"}
		} else {
			opts.MuscleGroupID = &parsed
		}
	}

	if raw := strings.TrimSpace(firstQueryValue(query, "equipment_type_id")); raw != "" {
		parsed, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || parsed <= 0 {
			errorsMap["equipment_type_id"] = []string{"The equipment type id must be a positive integer"}
		} else {
			opts.EquipmentTypeID = &parsed
		}
	}

	if raw := strings.TrimSpace(firstQueryValue(query, "difficulty_level_id")); raw != "" {
		parsed, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || parsed <= 0 {
			errorsMap["difficulty_level_id"] = []string{"The difficulty level id must be a positive integer"}
		} else {
			opts.DifficultyLevelID = &parsed
		}
	}

	if raw := strings.TrimSpace(firstQueryValue(query, "is_active")); raw != "" {
		parsed, err := strconv.ParseBool(raw)
		if err != nil {
			errorsMap["is_active"] = []string{"The is active field must be a boolean"}
		} else {
			opts.IsActive = &parsed
		}
	}

	page := 1
	if raw := strings.TrimSpace(firstQueryValue(query, "page")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			errorsMap["page"] = []string{"The page must be a positive integer"}
		} else {
			page = parsed
		}
	}
	opts.Page = page

	perPage := 20
	if raw := strings.TrimSpace(firstQueryValue(query, "per_page")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			errorsMap["per_page"] = []string{"The per page must be a positive integer"}
		} else {
			if parsed > 100 {
				parsed = 100
			}
			perPage = parsed
		}
	}
	opts.PerPage = perPage

	if len(errorsMap) > 0 {
		return ExerciseCatalogListOptions{}, errorsMap
	}

	return opts, nil
}

type exerciseCatalogScanner interface {
	Scan(dest ...any) error
}

func scanExerciseCatalogRow(row exerciseCatalogScanner) (ExerciseCatalogItem, error) {
	var (
		item               ExerciseCatalogItem
		description        string
		instructions       string
		equipmentTypeID    sql.NullInt64
		difficultyLevelID  sql.NullInt64
		thumbnailURL       sql.NullString
		thumbnailMediaType sql.NullString
		thumbnailSortOrder sql.NullInt64
	)

	if err := row.Scan(
		&item.ID,
		&item.Name,
		&item.Slug,
		&description,
		&instructions,
		&item.PrimaryMuscleGroupID,
		&item.PrimaryMuscleGroup.Code,
		&item.PrimaryMuscleGroup.Name,
		&equipmentTypeID,
		&difficultyLevelID,
		&item.IsActive,
		&item.CreatedAt,
		&item.UpdatedAt,
		&thumbnailURL,
		&thumbnailMediaType,
		&thumbnailSortOrder,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseCatalogItem{}, err
		}
		return ExerciseCatalogItem{}, err
	}

	item.Description = description
	item.Instructions = instructions
	item.PrimaryMuscleGroup.ID = item.PrimaryMuscleGroupID

	if equipmentTypeID.Valid {
		value := equipmentTypeID.Int64
		item.EquipmentTypeID = &value
	}

	if difficultyLevelID.Valid {
		value := difficultyLevelID.Int64
		item.DifficultyLevelID = &value
	}

	if thumbnailURL.Valid {
		sortOrder := 0
		if thumbnailSortOrder.Valid {
			sortOrder = int(thumbnailSortOrder.Int64)
		}
		item.Thumbnail = &ExerciseCatalogThumbnail{
			URL:       thumbnailURL.String,
			MediaType: thumbnailMediaType.String,
			SortOrder: sortOrder,
		}
	}

	return item, nil
}
