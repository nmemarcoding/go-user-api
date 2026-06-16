package models

import (
	"errors"
	"time"
)

type UserPlanScheduleDay struct {
	ID                   int64     `json:"id"`
	UserPlanEnrollmentID int64     `json:"user_plan_enrollment_id"`
	WorkoutPlanDayID     int64     `json:"workout_plan_day_id"`
	WeekdayID            int64     `json:"weekday_id"`
	CreatedAt            time.Time `json:"created_at"`
}

func (u *UserPlanScheduleDay) Validate() error {
	if u.UserPlanEnrollmentID <= 0 {
		return errors.New("user plan enrollment id is required")
	}

	if u.WorkoutPlanDayID <= 0 {
		return errors.New("workout plan day id is required")
	}

	if u.WeekdayID <= 0 {
		return errors.New("weekday id is required")
	}

	return nil
}
