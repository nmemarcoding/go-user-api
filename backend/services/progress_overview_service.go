package services

type ProgressOverviewResult struct {
	WorkoutsCompleted int      `json:"workouts_completed"`
	TotalVolume       float64  `json:"total_volume"`
	CurrentWeight     *float64 `json:"current_weight,omitempty"`
	DifferenceToGoal  *float64 `json:"difference_to_goal,omitempty"`
	CurrentStreak     int      `json:"current_streak"`
}

func GetProgressOverview(userID int64) (ProgressOverviewResult, error) {
	stats, err := GetDashboardStats(userID)
	if err != nil {
		return ProgressOverviewResult{}, err
	}

	result := ProgressOverviewResult{
		WorkoutsCompleted: stats.TotalWorkoutsCompleted,
		TotalVolume:       stats.TotalVolumeLast30Days,
		CurrentStreak:     stats.CurrentStreak,
	}

	weightProgress, err := GetUserWeightProgressSummary(userID)
	if err == nil {
		result.CurrentWeight = weightProgress.CurrentWeight
		result.DifferenceToGoal = weightProgress.DifferenceToGoal
	}

	return result, nil
}
