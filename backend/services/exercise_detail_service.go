package services

import (
	"database/sql"
	"errors"
	"strings"
	"time"

	"my-go-server/config"
)

type ExerciseDetail struct {
	ID                    int64                       `json:"id"`
	Name                  string                      `json:"name"`
	Slug                  string                      `json:"slug"`
	Description           string                      `json:"description,omitempty"`
	Instructions          string                      `json:"instructions,omitempty"`
	PrimaryMuscleGroupID  int64                       `json:"primary_muscle_group_id"`
	PrimaryMuscleGroup    ExerciseCatalogMuscleGroup  `json:"primary_muscle_group"`
	SecondaryMuscleGroups []ExerciseDetailMuscleGroup `json:"secondary_muscle_groups"`
	EquipmentTypeID       *int64                      `json:"equipment_type_id,omitempty"`
	DifficultyLevelID     *int64                      `json:"difficulty_level_id,omitempty"`
	IsActive              bool                        `json:"is_active"`
	Thumbnail             *ExerciseCatalogThumbnail   `json:"thumbnail,omitempty"`
	Media                 []ExerciseDetailMedia       `json:"media"`
	CreatedAt             time.Time                   `json:"created_at"`
	UpdatedAt             time.Time                   `json:"updated_at"`
}

type ExerciseDetailMuscleGroup struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
}

type ExerciseDetailMedia struct {
	ID        int64     `json:"id"`
	MediaType string    `json:"media_type"`
	URL       string    `json:"url"`
	SortOrder int       `json:"sort_order"`
	CreatedAt time.Time `json:"created_at"`
}

var ErrExerciseMediaNotFound = errors.New("exercise media not found")

func GetExerciseByID(exerciseID int64) (ExerciseDetail, error) {
	item, err := getExerciseCatalogItemByID(exerciseID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetail{}, ErrExerciseNotFound
		}
		return ExerciseDetail{}, err
	}

	secondaryGroups, err := listExerciseSecondaryMuscleGroups(exerciseID)
	if err != nil {
		return ExerciseDetail{}, err
	}

	media, err := listExerciseMedia(exerciseID)
	if err != nil {
		return ExerciseDetail{}, err
	}

	return ExerciseDetail{
		ID:                    item.ID,
		Name:                  item.Name,
		Slug:                  item.Slug,
		Description:           item.Description,
		Instructions:          item.Instructions,
		PrimaryMuscleGroupID:  item.PrimaryMuscleGroupID,
		PrimaryMuscleGroup:    item.PrimaryMuscleGroup,
		SecondaryMuscleGroups: secondaryGroups,
		EquipmentTypeID:       item.EquipmentTypeID,
		DifficultyLevelID:     item.DifficultyLevelID,
		IsActive:              item.IsActive,
		Thumbnail:             item.Thumbnail,
		Media:                 media,
		CreatedAt:             item.CreatedAt,
		UpdatedAt:             item.UpdatedAt,
	}, nil
}

func ListExerciseMediaByExerciseID(exerciseID int64) ([]ExerciseDetailMedia, error) {
	if _, err := GetExerciseByID(exerciseID); err != nil {
		return nil, err
	}

	return listExerciseMedia(exerciseID)
}

func CreateExerciseMedia(exerciseID int64, mediaType, url string, sortOrder int) (ExerciseDetailMedia, error) {
	if _, err := GetExerciseByID(exerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetailMedia{}, ErrExerciseNotFound
		}
		return ExerciseDetailMedia{}, err
	}

	if sortOrder <= 0 {
		sortOrder = 1
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		INSERT INTO exercise_media (exercise_id, media_type, url, sort_order)
		VALUES (?, ?, ?, ?)
	`, exerciseID, strings.TrimSpace(mediaType), strings.TrimSpace(url), sortOrder)
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetailMedia{}, err
	}

	row := config.DB.QueryRow(`
		SELECT id, media_type, url, sort_order, created_at
		FROM exercise_media
		WHERE id = ?
	`, insertID)

	var item ExerciseDetailMedia
	if err := row.Scan(&item.ID, &item.MediaType, &item.URL, &item.SortOrder, &item.CreatedAt); err != nil {
		return ExerciseDetailMedia{}, err
	}

	return item, nil
}

type PatchExerciseMediaInput struct {
	ActorUserID int64
	ExerciseID  int64
	MediaID     int64
	MediaType   *string
	URL         *string
	SortOrder   *int
}

func PatchExerciseMedia(input PatchExerciseMediaInput) (ExerciseDetailMedia, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetailMedia{}, ErrUserNotFound
		}
		return ExerciseDetailMedia{}, err
	}
	if !actor.IsActive {
		return ExerciseDetailMedia{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(input.ExerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetailMedia{}, ErrExerciseNotFound
		}
		return ExerciseDetailMedia{}, err
	}

	existing, err := getExerciseMediaByID(input.ExerciseID, input.MediaID)
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	newMediaType := existing.MediaType
	if input.MediaType != nil {
		newMediaType = strings.TrimSpace(*input.MediaType)
		if newMediaType == "" {
			return ExerciseDetailMedia{}, errors.New("media_type is required")
		}
	}

	newURL := existing.URL
	if input.URL != nil {
		newURL = strings.TrimSpace(*input.URL)
		if newURL == "" {
			return ExerciseDetailMedia{}, errors.New("url is required")
		}
	}

	newSortOrder := existing.SortOrder
	if input.SortOrder != nil {
		if *input.SortOrder <= 0 {
			return ExerciseDetailMedia{}, errors.New("sort_order must be positive")
		}
		newSortOrder = *input.SortOrder
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		UPDATE exercise_media
		SET media_type = ?, url = ?, sort_order = ?
		WHERE id = ? AND exercise_id = ?
	`, newMediaType, newURL, newSortOrder, input.MediaID, input.ExerciseID)
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}
	if rowsAffected == 0 {
		return ExerciseDetailMedia{}, ErrExerciseMediaNotFound
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetailMedia{}, err
	}

	return getExerciseMediaByID(input.ExerciseID, input.MediaID)
}

func DeleteExerciseMedia(input PatchExerciseMediaInput) (ExerciseDetailMedia, error) {
	actor, err := GetUserByID(input.ActorUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetailMedia{}, ErrUserNotFound
		}
		return ExerciseDetailMedia{}, err
	}
	if !actor.IsActive {
		return ExerciseDetailMedia{}, ErrUserInactive
	}

	if _, err := GetExerciseByID(input.ExerciseID); err != nil {
		if errors.Is(err, ErrExerciseNotFound) {
			return ExerciseDetailMedia{}, ErrExerciseNotFound
		}
		return ExerciseDetailMedia{}, err
	}

	existing, err := getExerciseMediaByID(input.ExerciseID, input.MediaID)
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(`
		DELETE FROM exercise_media
		WHERE id = ? AND exercise_id = ?
	`, input.MediaID, input.ExerciseID)
	if err != nil {
		return ExerciseDetailMedia{}, err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return ExerciseDetailMedia{}, err
	}
	if rowsAffected == 0 {
		return ExerciseDetailMedia{}, ErrExerciseMediaNotFound
	}

	if err := tx.Commit(); err != nil {
		return ExerciseDetailMedia{}, err
	}

	return existing, nil
}

func listExerciseSecondaryMuscleGroups(exerciseID int64) ([]ExerciseDetailMuscleGroup, error) {
	rows, err := config.DB.Query(`
		SELECT mg.id, mg.code, mg.name, emg.role, mg.created_at
		FROM exercise_muscle_groups emg
		INNER JOIN muscle_groups mg ON mg.id = emg.muscle_group_id
		WHERE emg.exercise_id = ?
		  AND emg.role IN ('secondary', 'stabilizer')
		ORDER BY emg.role ASC, mg.name ASC, mg.id ASC
	`, exerciseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	groups := make([]ExerciseDetailMuscleGroup, 0)
	for rows.Next() {
		var group ExerciseDetailMuscleGroup
		if err := rows.Scan(&group.ID, &group.Code, &group.Name, &group.Role, &group.CreatedAt); err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return groups, nil
}

func listExerciseMedia(exerciseID int64) ([]ExerciseDetailMedia, error) {
	rows, err := config.DB.Query(`
		SELECT id, media_type, url, sort_order, created_at
		FROM exercise_media
		WHERE exercise_id = ?
		ORDER BY sort_order ASC, id ASC
	`, exerciseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	media := make([]ExerciseDetailMedia, 0)
	for rows.Next() {
		var item ExerciseDetailMedia
		if err := rows.Scan(&item.ID, &item.MediaType, &item.URL, &item.SortOrder, &item.CreatedAt); err != nil {
			return nil, err
		}
		media = append(media, item)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return media, nil
}

func getExerciseMediaByID(exerciseID, mediaID int64) (ExerciseDetailMedia, error) {
	row := config.DB.QueryRow(`
		SELECT id, media_type, url, sort_order, created_at
		FROM exercise_media
		WHERE exercise_id = ? AND id = ?
	`, exerciseID, mediaID)

	var item ExerciseDetailMedia
	if err := row.Scan(&item.ID, &item.MediaType, &item.URL, &item.SortOrder, &item.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ExerciseDetailMedia{}, ErrExerciseMediaNotFound
		}
		return ExerciseDetailMedia{}, err
	}

	return item, nil
}
