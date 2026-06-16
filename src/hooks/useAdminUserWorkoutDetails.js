import { useState } from 'react';

// Loads the detail (session + exercises/sets) for a single completed workout of a
// given user, for the admin user-detail view. Encapsulates the open/loading state
// and the two API calls so the page component stays presentational.
export function useAdminUserWorkoutDetails(userId) {
  const [workoutDetailsOpen, setWorkoutDetailsOpen] = useState(false);
  const [selectedWorkoutDetails, setSelectedWorkoutDetails] = useState(null);
  const [workoutDetailsLoading, setWorkoutDetailsLoading] = useState(false);

  const handleWorkoutClick = async (workout) => {
    setWorkoutDetailsLoading(true);
    try {
      const api = (await import('../services/api')).default;
      const { getResponseData } = await import('../services/apiHelpers');

      const [workoutResponse, exercisesResponse] = await Promise.all([
        api.get(`/admin/users/${userId}/workouts/${workout.id}`),
        api.get(`/admin/users/${userId}/workouts/${workout.id}/exercises`),
      ]);

      const workoutData = getResponseData(workoutResponse);
      const exercisesData = getResponseData(exercisesResponse) || [];

      // The API may nest the session under `session`/`workout`, and exercises may
      // arrive as a bare array or under `items`/`exercises`.
      const finalWorkoutData = workoutData?.session || workoutData?.workout || workoutData;
      const finalExercisesData = Array.isArray(exercisesData)
        ? exercisesData
        : exercisesData?.items || exercisesData?.exercises || [];

      setSelectedWorkoutDetails({
        ...finalWorkoutData,
        exercises: finalExercisesData,
      });
      setWorkoutDetailsOpen(true);
    } catch (error) {
      console.error('Failed to fetch workout details:', error);
      alert('Failed to load workout details: ' + (error.message || 'Unknown error'));
    } finally {
      setWorkoutDetailsLoading(false);
    }
  };

  const closeWorkoutDetails = () => setWorkoutDetailsOpen(false);

  return {
    workoutDetailsOpen,
    selectedWorkoutDetails,
    workoutDetailsLoading,
    handleWorkoutClick,
    closeWorkoutDetails,
  };
}
