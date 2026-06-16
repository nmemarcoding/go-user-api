package services

import (
	"database/sql"
	"errors"

	"my-go-server/config"
	"my-go-server/models"
)

func ListPlanCategories() ([]models.PlanCategory, error) {
	rows, err := config.DB.Query(`
		SELECT id, code, name, created_at
		FROM plan_categories
		ORDER BY name ASC, id ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categories := make([]models.PlanCategory, 0)
	for rows.Next() {
		category, err := scanPlanCategoryRow(rows)
		if err != nil {
			return nil, err
		}
		categories = append(categories, category)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return categories, nil
}

type planCategoryScanner interface {
	Scan(dest ...any) error
}

func scanPlanCategoryRow(row planCategoryScanner) (models.PlanCategory, error) {
	var category models.PlanCategory
	if err := row.Scan(
		&category.ID,
		&category.Code,
		&category.Name,
		&category.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.PlanCategory{}, err
		}
		return models.PlanCategory{}, err
	}

	return category, nil
}
