package services

import (
	"database/sql"
	"errors"
	"strings"
	"time"

	"my-go-server/config"
	"my-go-server/models"

	"github.com/go-sql-driver/mysql"
)

var ErrProfileNotFound = errors.New("profile not found")
var ErrProfileAlreadyExists = errors.New("profile already exists")

type CreateProfileInput struct {
	UserID             int64
	FirstName          string
	LastName           string
	HeightValue        float64
	HeightUnit         string
	CurrentWeightValue *float64
	CurrentWeightUnit  *string
	GoalWeightValue    *float64
	GoalWeightUnit     *string
	DateOfBirth        *time.Time
	Sex                *string
}

type UpdateProfileInput struct {
	UserID             int64
	FirstName          string
	LastName           string
	HeightValue        float64
	HeightUnit         string
	CurrentWeightValue float64
	CurrentWeightUnit  string
	GoalWeightValue    float64
	GoalWeightUnit     string
	DateOfBirth        *time.Time
	Sex                *string
}

type PatchProfileInput struct {
	UserID              int64
	FirstName           *string
	LastName            *string
	HeightValue         *float64
	HeightUnit          *string
	CurrentWeightValue  *float64
	CurrentWeightUnit   *string
	GoalWeightValue     *float64
	GoalWeightUnit      *string
	DateOfBirthProvided bool
	DateOfBirth         *time.Time
	SexProvided         bool
	Sex                 *string
}

func GetCurrentUserProfile(userID int64) (models.UserProfile, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserProfile{}, ErrUserNotFound
		}
		return models.UserProfile{}, err
	}

	if !user.IsActive {
		return models.UserProfile{}, ErrUserInactive
	}

	row := config.DB.QueryRow(`
		SELECT user_id, first_name, last_name, height_value, height_unit,
		       current_weight_value, current_weight_unit, goal_weight_value, goal_weight_unit,
		       date_of_birth, sex, created_at, updated_at
		FROM user_profiles
		WHERE user_id = ?
	`, userID)

	return scanUserProfileRow(row)
}

func CreateCurrentUserProfile(input CreateProfileInput) (models.UserProfile, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserProfile{}, ErrUserNotFound
		}
		return models.UserProfile{}, err
	}

	if !user.IsActive {
		return models.UserProfile{}, ErrUserInactive
	}

	if hasProfile, err := UserHasProfile(input.UserID); err != nil {
		return models.UserProfile{}, err
	} else if hasProfile {
		return models.UserProfile{}, ErrProfileAlreadyExists
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserProfile{}, err
	}
	defer tx.Rollback()

	currentWeightUnit := "lb"
	if input.CurrentWeightUnit != nil {
		currentWeightUnit = strings.TrimSpace(*input.CurrentWeightUnit)
	}

	goalWeightUnit := "lb"
	if input.GoalWeightUnit != nil {
		goalWeightUnit = strings.TrimSpace(*input.GoalWeightUnit)
	}

	var sex any
	if input.Sex != nil {
		sex = strings.TrimSpace(*input.Sex)
	}

	_, err = tx.Exec(`
		INSERT INTO user_profiles (
			user_id, first_name, last_name, height_value, height_unit,
			current_weight_value, current_weight_unit, goal_weight_value, goal_weight_unit,
			date_of_birth, sex
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`,
		input.UserID,
		strings.TrimSpace(input.FirstName),
		strings.TrimSpace(input.LastName),
		input.HeightValue,
		strings.TrimSpace(input.HeightUnit),
		input.CurrentWeightValue,
		currentWeightUnit,
		input.GoalWeightValue,
		goalWeightUnit,
		input.DateOfBirth,
		sex,
	)
	if err != nil {
		if mysqlErr, ok := err.(*mysql.MySQLError); ok && mysqlErr.Number == 1062 {
			return models.UserProfile{}, ErrProfileAlreadyExists
		}
		return models.UserProfile{}, err
	}

	if input.CurrentWeightValue != nil {
		_, err = tx.Exec(`
			INSERT INTO user_weight_logs (user_id, weight_value, weight_unit, recorded_on, note)
			VALUES (?, ?, ?, UTC_DATE(), ?)
		`, input.UserID, *input.CurrentWeightValue, strings.TrimSpace(*input.CurrentWeightUnit), "profile_create")
		if err != nil {
			return models.UserProfile{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return models.UserProfile{}, err
	}

	return GetCurrentUserProfile(input.UserID)
}

func UpdateCurrentUserProfile(input UpdateProfileInput) (models.UserProfile, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserProfile{}, ErrUserNotFound
		}
		return models.UserProfile{}, err
	}

	if !user.IsActive {
		return models.UserProfile{}, ErrUserInactive
	}

	existingProfile, err := GetCurrentUserProfile(input.UserID)
	if err != nil {
		return models.UserProfile{}, err
	}

	tx, err := config.BeginTx()
	if err != nil {
		return models.UserProfile{}, err
	}
	defer tx.Rollback()

	var sex any
	if input.Sex != nil {
		sex = strings.TrimSpace(*input.Sex)
	}

	_, err = tx.Exec(`
		UPDATE user_profiles
		SET first_name = ?, last_name = ?, height_value = ?, height_unit = ?,
		    current_weight_value = ?, current_weight_unit = ?,
		    goal_weight_value = ?, goal_weight_unit = ?,
		    date_of_birth = ?, sex = ?, updated_at = UTC_TIMESTAMP()
		WHERE user_id = ?
	`,
		strings.TrimSpace(input.FirstName),
		strings.TrimSpace(input.LastName),
		input.HeightValue,
		strings.TrimSpace(input.HeightUnit),
		input.CurrentWeightValue,
		strings.TrimSpace(input.CurrentWeightUnit),
		input.GoalWeightValue,
		strings.TrimSpace(input.GoalWeightUnit),
		input.DateOfBirth,
		sex,
		input.UserID,
	)
	if err != nil {
		return models.UserProfile{}, err
	}

	weightChanged := existingProfile.CurrentWeightValue == nil ||
		*existingProfile.CurrentWeightValue != input.CurrentWeightValue ||
		strings.TrimSpace(existingProfile.CurrentWeightUnit) != strings.TrimSpace(input.CurrentWeightUnit)

	if weightChanged {
		_, err = tx.Exec(`
			INSERT INTO user_weight_logs (user_id, weight_value, weight_unit, recorded_on, note)
			VALUES (?, ?, ?, UTC_DATE(), ?)
		`, input.UserID, input.CurrentWeightValue, strings.TrimSpace(input.CurrentWeightUnit), "profile_update")
		if err != nil {
			return models.UserProfile{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return models.UserProfile{}, err
	}

	return GetCurrentUserProfile(input.UserID)
}

func PatchCurrentUserProfile(input PatchProfileInput) (models.UserProfile, error) {
	user, err := GetUserByID(input.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserProfile{}, ErrUserNotFound
		}
		return models.UserProfile{}, err
	}

	if !user.IsActive {
		return models.UserProfile{}, ErrUserInactive
	}

	if _, err := GetCurrentUserProfile(input.UserID); err != nil {
		return models.UserProfile{}, err
	}

	setClauses := []string{}
	args := []any{}

	if input.FirstName != nil {
		setClauses = append(setClauses, "first_name = ?")
		args = append(args, strings.TrimSpace(*input.FirstName))
	}

	if input.LastName != nil {
		setClauses = append(setClauses, "last_name = ?")
		args = append(args, strings.TrimSpace(*input.LastName))
	}

	if input.HeightValue != nil {
		setClauses = append(setClauses, "height_value = ?")
		args = append(args, *input.HeightValue)
	}

	if input.HeightUnit != nil {
		setClauses = append(setClauses, "height_unit = ?")
		args = append(args, strings.TrimSpace(*input.HeightUnit))
	}

	if input.CurrentWeightValue != nil {
		setClauses = append(setClauses, "current_weight_value = ?")
		args = append(args, *input.CurrentWeightValue)
	}

	if input.CurrentWeightUnit != nil {
		setClauses = append(setClauses, "current_weight_unit = ?")
		args = append(args, strings.TrimSpace(*input.CurrentWeightUnit))
	}

	if input.GoalWeightValue != nil {
		setClauses = append(setClauses, "goal_weight_value = ?")
		args = append(args, *input.GoalWeightValue)
	}

	if input.GoalWeightUnit != nil {
		setClauses = append(setClauses, "goal_weight_unit = ?")
		args = append(args, strings.TrimSpace(*input.GoalWeightUnit))
	}

	if input.DateOfBirthProvided {
		setClauses = append(setClauses, "date_of_birth = ?")
		args = append(args, input.DateOfBirth)
	}

	if input.SexProvided {
		setClauses = append(setClauses, "sex = ?")
		if input.Sex == nil {
			args = append(args, nil)
		} else {
			args = append(args, strings.TrimSpace(*input.Sex))
		}
	}

	setClauses = append(setClauses, "updated_at = UTC_TIMESTAMP()")
	args = append(args, input.UserID)

	query := `
		UPDATE user_profiles
		SET ` + strings.Join(setClauses, ", ") + `
		WHERE user_id = ?
	`

	if _, err := config.DB.Exec(query, args...); err != nil {
		return models.UserProfile{}, err
	}

	return GetCurrentUserProfile(input.UserID)
}

type profileScanner interface {
	Scan(dest ...any) error
}

func scanUserProfileRow(row profileScanner) (models.UserProfile, error) {
	var profile models.UserProfile
	var currentWeight sql.NullFloat64
	var goalWeight sql.NullFloat64
	var dateOfBirth sql.NullTime
	var sex sql.NullString

	err := row.Scan(
		&profile.UserID,
		&profile.FirstName,
		&profile.LastName,
		&profile.HeightValue,
		&profile.HeightUnit,
		&currentWeight,
		&profile.CurrentWeightUnit,
		&goalWeight,
		&profile.GoalWeightUnit,
		&dateOfBirth,
		&sex,
		&profile.CreatedAt,
		&profile.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.UserProfile{}, ErrProfileNotFound
		}
		return models.UserProfile{}, err
	}

	if currentWeight.Valid {
		profile.CurrentWeightValue = &currentWeight.Float64
	}

	if goalWeight.Valid {
		profile.GoalWeightValue = &goalWeight.Float64
	}

	if dateOfBirth.Valid {
		dob := dateOfBirth.Time
		profile.DateOfBirth = &dob
	}

	if sex.Valid {
		profile.Sex = sex.String
	}

	return profile, nil
}
