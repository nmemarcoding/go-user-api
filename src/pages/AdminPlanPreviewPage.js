import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import PageHeader from '../components/layout/PageHeader';
import { formatPlanSetSummary } from '../utils/plans';
import {
  getWorkoutPlan,
  getWorkoutPlanDayExercises,
  getWorkoutPlanDayExerciseSets,
  getWorkoutPlanDays,
} from '../services/plans';

function AdminPlanPreviewPage() {
  const navigate = useNavigate();
  const { planId } = useParams();

  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [dayMap, setDayMap] = useState({});
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const [planResult, daysResult] = await Promise.all([
          getWorkoutPlan(planId),
          getWorkoutPlanDays(planId),
        ]);

        const nextPlan = planResult?.plan || planResult || null;
        const nextDays = Array.isArray(daysResult) ? daysResult : daysResult?.items || [];
        const nextDayMap = {};

        await Promise.all(
          nextDays.map(async (day) => {
            const exercisesResult = await getWorkoutPlanDayExercises(planId, day.id);
            const exercises = exercisesResult?.items || exercisesResult || [];
            const exerciseMap = {};

            await Promise.all(
              exercises.map(async (exercise) => {
                const setsResult = await getWorkoutPlanDayExerciseSets(planId, day.id, exercise.id);
                exerciseMap[exercise.id] = {
                  exercise,
                  sets: setsResult?.items || setsResult || [],
                };
              })
            );

            nextDayMap[day.id] = {
              day,
              exercises,
              exerciseMap,
            };
          })
        );

        if (!isMounted) {
          return;
        }

        setPlan(nextPlan);
        setDays(nextDays);
        setDayMap(nextDayMap);
        setStatus('loaded');
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setError(loadError);
        setStatus('error');
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [planId]);

  if (status === 'loading') {
    return <Loader label="Loading plan preview" />;
  }

  if (status === 'error') {
    return <ErrorAlert title="Unable to load preview" description={error?.message || 'Please try again.'} onRetry={() => navigate(`/admin/plans/${planId}/builder`)} />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title={plan?.name || 'Plan Preview'}
        description="This view mirrors the structure users will follow when they activate the plan."
        action={
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to={`/admin/plans/${planId}/builder`} variant="secondary">
              Back to builder
            </Button>
            <Button as={Link} to={`/admin/plans/${planId}/edit`} variant="secondary">
              Edit plan
            </Button>
          </div>
        }
      />

      {days.length === 0 ? (
        <EmptyState
          title="No days configured"
          message="Add days in the builder before previewing the plan."
          actionLabel="Open Builder"
          onAction={() => navigate(`/admin/plans/${planId}/builder`)}
        />
      ) : (
        <div className="space-y-5">
          {days.map((day) => {
            const dayData = dayMap[day.id] || { exercises: [], exerciseMap: {} };

            return (
              <Card
                key={day.id}
                title={`Day ${day.day_number}: ${day.title || 'Untitled day'}`}
                subtitle={day.description || `${dayData.exercises.length} exercises`}
                contentClassName="space-y-4"
              >
                {dayData.exercises.length === 0 ? (
                  <EmptyState
                    title="No exercises"
                    message="This day is still empty."
                    actionLabel="Open Builder"
                    onAction={() => navigate(`/admin/plans/${planId}/builder`)}
                  />
                ) : (
                  <div className="space-y-4">
                    {dayData.exercises.map((exercise) => {
                      const exerciseData = dayData.exerciseMap[exercise.id] || { sets: [] };

                      return (
                        <div key={exercise.id} className="rounded-2xl border border-border bg-background px-4 py-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-base font-semibold text-text-primary">
                                {exercise.exercise?.name || exercise.name}
                              </p>
                              <p className="text-sm text-text-secondary">{exerciseData.sets.length} sets</p>
                            </div>
                            <p className="text-sm text-text-secondary">
                              {exercise.default_rest_seconds ? `${exercise.default_rest_seconds}s rest` : 'Open rest'}
                            </p>
                          </div>

                          <div className="mt-4 space-y-2">
                            {exerciseData.sets.map((setItem) => (
                              <div key={setItem.id} className="flex items-center justify-between rounded-xl bg-surfaceMuted/60 px-4 py-3">
                                <div>
                                  <p className="text-sm font-semibold text-text-primary">Set {setItem.set_number}</p>
                                  <p className="text-sm text-text-secondary">{formatPlanSetSummary(setItem)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminPlanPreviewPage;
