package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"
)

type WorkoutPlanListOptions struct {
	CategoryID        *int64
	DaysPerWeek       *int
	DifficultyLevelID *int64
	IsActive          *string
	Page              int
	PerPage           int
}

type WorkoutPlanListResult struct {
	Items      []WorkoutPlanListItem
	Total      int
	Page       int
	PerPage    int
	TotalPages int
}

type WorkoutPlanListItem struct {
	ID                int64               `json:"id"`
	Name              string              `json:"name"`
	Slug              string              `json:"slug"`
	CategoryID        int64               `json:"category_id"`
	DaysPerWeek       uint8               `json:"days_per_week"`
	Description       string              `json:"description,omitempty"`
	DifficultyLevelID *int64              `json:"difficulty_level_id,omitempty"`
	IsActive          bool                `json:"is_active"`
	CreatedAt         time.Time           `json:"created_at"`
	UpdatedAt         time.Time           `json:"updated_at"`
	Category          models.PlanCategory `json:"category"`
}

func ListWorkoutPlans(opts WorkoutPlanListOptions) (WorkoutPlanListResult, error) {
	if opts.Page <= 0 {
		opts.Page = 1
	}
	if opts.PerPage <= 0 {
		opts.PerPage = 20
	}
	if opts.IsActive == nil {
		defaultActive := "true"
		opts.IsActive = &defaultActive
	}

	whereClauses := []string{"1 = 1"}
	args := []any{}

	if opts.CategoryID != nil {
		whereClauses = append(whereClauses, "p.category_id = ?")
		args = append(args, *opts.CategoryID)
	}

	if opts.DaysPerWeek != nil {
		whereClauses = append(whereClauses, "p.days_per_week = ?")
		args = append(args, *opts.DaysPerWeek)
	}

	if opts.DifficultyLevelID != nil {
		whereClauses = append(whereClauses, "p.difficulty_level_id = ?")
		args = append(args, *opts.DifficultyLevelID)
	}

	if opts.IsActive != nil && *opts.IsActive != "all" {
		isActiveValue := *opts.IsActive == "true"
		whereClauses = append(whereClauses, "p.is_active = ?")
		args = append(args, isActiveValue)
	}

	whereSQL := strings.Join(whereClauses, " AND ")

	var total int
	countQuery := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM workout_plans p
		WHERE %s
	`, whereSQL)
	if err := config.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return WorkoutPlanListResult{}, err
	}

	offset := (opts.Page - 1) * opts.PerPage
	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, opts.PerPage, offset)

	query := fmt.Sprintf(`
		SELECT
			p.id,
			p.name,
			p.slug,
			p.category_id,
			p.days_per_week,
			COALESCE(p.description, ''),
			p.difficulty_level_id,
			p.is_active,
			p.created_at,
			p.updated_at,
			c.id,
			c.code,
			c.name,
			c.created_at
		FROM workout_plans p
		INNER JOIN plan_categories c ON c.id = p.category_id
		WHERE %s
		ORDER BY p.days_per_week ASC, c.name ASC, p.id ASC
		LIMIT ? OFFSET ?
	`, whereSQL)

	rows, err := config.DB.Query(query, queryArgs...)
	if err != nil {
		return WorkoutPlanListResult{}, err
	}
	defer rows.Close()

	items := make([]WorkoutPlanListItem, 0)
	for rows.Next() {
		item, err := scanWorkoutPlanListRow(rows)
		if err != nil {
			return WorkoutPlanListResult{}, err
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return WorkoutPlanListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = (total + opts.PerPage - 1) / opts.PerPage
	}

	return WorkoutPlanListResult{
		Items:      items,
		Total:      total,
		Page:       opts.Page,
		PerPage:    opts.PerPage,
		TotalPages: totalPages,
	}, nil
}

func ParseWorkoutPlanListOptions(query map[string][]string) (WorkoutPlanListOptions, map[string][]string) {
	errorsMap := map[string][]string{}
	opts := WorkoutPlanListOptions{}

	if raw := strings.TrimSpace(firstQueryValue(query, "category_id")); raw != "" {
		parsed, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || parsed <= 0 {
			errorsMap["category_id"] = []string{"The category id must be a positive integer"}
		} else {
			opts.CategoryID = &parsed
		}
	}

	if raw := strings.TrimSpace(firstQueryValue(query, "days_per_week")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			errorsMap["days_per_week"] = []string{"The days per week must be a positive integer"}
		} else {
			opts.DaysPerWeek = &parsed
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
		if raw != "all" && raw != "true" && raw != "false" {
			errorsMap["is_active"] = []string{"The is active field must be 'true', 'false', or 'all'"}
		} else {
			opts.IsActive = &raw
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
		return WorkoutPlanListOptions{}, errorsMap
	}

	return opts, nil
}

type workoutPlanListScanner interface {
	Scan(dest ...any) error
}

func scanWorkoutPlanListRow(row workoutPlanListScanner) (WorkoutPlanListItem, error) {
	var item WorkoutPlanListItem
	var description sql.NullString
	var difficultyLevelID sql.NullInt64

	if err := row.Scan(
		&item.ID,
		&item.Name,
		&item.Slug,
		&item.CategoryID,
		&item.DaysPerWeek,
		&description,
		&difficultyLevelID,
		&item.IsActive,
		&item.CreatedAt,
		&item.UpdatedAt,
		&item.Category.ID,
		&item.Category.Code,
		&item.Category.Name,
		&item.Category.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return WorkoutPlanListItem{}, err
		}
		return WorkoutPlanListItem{}, err
	}

	if description.Valid {
		item.Description = description.String
	}
	if difficultyLevelID.Valid {
		item.DifficultyLevelID = &difficultyLevelID.Int64
	}

	return item, nil
}
