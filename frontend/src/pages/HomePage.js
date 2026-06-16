import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import InlineError from '../components/feedback/InlineError';
import Toast from '../components/feedback/Toast';
import PageHeader from '../components/layout/PageHeader';
import WeightLogModal from '../components/weight/WeightLogModal';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import { getDashboardWithMeta } from '../services/dashboard';
import { formatDate, formatDateTime, formatDuration, formatNumber, formatSignedNumber, formatWeight } from '../utils/formatters';

function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const profile = useProfileStore((state) => state.profile);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
  const [dashboard, setDashboard] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [isWeightLogModalOpen, setIsWeightLogModalOpen] = useState(false);
  const [weightLogSuccessMessage, setWeightLogSuccessMessage] = useState('');
  const [serverToday, setServerToday] = useState('');

  const refreshDashboard = useCallback(async () => {
    const [dashboardResult] = await Promise.all([
      getDashboardWithMeta(),
      fetchProfile().catch(() => null),
    ]);

    setDashboard(dashboardResult.data);
    setServerToday(dashboardResult.serverDate || '');
    return dashboardResult.data;
  }, [fetchProfile]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const dashboardData = await refreshDashboard();

        if (!isMounted) {
          return;
        }

        setDashboard(dashboardData);
        setStatus('loaded');
      } catch (fetchError) {
        if (!isMounted) {
          return;
        }

        setError(fetchError);
        setStatus('error');
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [refreshDashboard]);

  useEffect(() => {
    if (!weightLogSuccessMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setWeightLogSuccessMessage('');
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [weightLogSuccessMessage]);

  const welcomeName = useMemo(() => {
    const firstName = profile?.first_name?.trim();
    if (firstName) {
      return firstName;
    }

    const fallbackEmail = authUser?.email?.trim();
    if (fallbackEmail) {
      return fallbackEmail.split('@')[0];
    }

    return 'there';
  }, [authUser?.email, profile?.first_name]);

  const currentPlan = dashboard?.current_plan?.enrollment?.plan ?? null;
  const currentPlanSchedule = dashboard?.current_plan?.schedule ?? [];
  const todayStatus = dashboard?.today_status ?? null;
  const quickStats = dashboard?.quick_stats ?? {};
  const goalProgress = dashboard?.goal_progress ?? null;
  const recentWorkouts = dashboard?.recent_workouts ?? [];
  const defaultWeightUnit = profile?.current_weight_unit || profile?.goal_weight_unit || 'kg';

  const handleWeightLogSuccess = async () => {
    setWeightLogSuccessMessage('Weight logged successfully.');
    await refreshDashboard().catch(() => null);
  };

  if (status === 'loading') {
    return <Loader label="Loading dashboard" />;
  }

  if (status === 'error') {
    return <InlineError title="Dashboard unavailable" message={error?.message || 'Please try again.'} />;
  }

  const showSuccessMessage = location.state?.message;

  return (
    <div className="space-y-6">
      {weightLogSuccessMessage ? (
        <Toast tone="success" title="Saved" message={weightLogSuccessMessage} />
      ) : null}

      {showSuccessMessage ? (
        <Toast tone="success" title="Updated" message={showSuccessMessage} />
      ) : null}

      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${welcomeName}`}
        description="A simple snapshot of today's workout, your plan, and your latest progress."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-gradient-to-br from-brand-50 to-white">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Completed</p>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">
            {formatNumber(quickStats.completed_workouts_total || 0, 0)}
          </p>
          <p className="mt-1 text-sm text-text-secondary">Workouts completed overall</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">This week</p>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">
            {formatNumber(quickStats.completed_workouts_this_week || 0, 0)}
          </p>
          <p className="mt-1 text-sm text-text-secondary">Finished workouts this week</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Planned</p>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">
            {formatNumber(quickStats.planned_workouts_this_week || 0, 0)}
          </p>
          <p className="mt-1 text-sm text-text-secondary">Workouts scheduled this week</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Last workout</p>
          <p className="mt-3 font-display text-lg font-semibold tracking-tight text-text-primary">
            {quickStats.last_workout_at ? formatDateTime(quickStats.last_workout_at) : 'No workouts yet'}
          </p>
          <p className="mt-1 text-sm text-text-secondary">Most recent workout session</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card
          title="Today workout"
          subtitle="What you need to know before starting."
          contentClassName="space-y-4"
        >
          {todayStatus?.is_workout_day ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  Workout day
                </span>
                {todayStatus.already_completed ? (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Already completed
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Ready to start
                  </span>
                )}
              </div>
              <div>
                <p className="font-display text-xl font-semibold tracking-tight text-text-primary">
                  {todayStatus.plan_day?.title || 'Workout ready'}
                </p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  {todayStatus.plan_day?.description || 'Your plan has a workout scheduled for today.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button as={Link} to="/workout">
                  Open workout
                </Button>
                <Button variant="secondary" as={Link} to="/plans">
                  Browse plans
                </Button>
              </div>
            </>
          ) : currentPlan ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surfaceMuted px-3 py-1 text-xs font-semibold text-text-secondary">
                  Rest day
                </span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  Next workout soon
                </span>
              </div>
              <div>
                <p className="font-display text-xl font-semibold tracking-tight text-text-primary">
                  {todayStatus?.plan_day?.title || 'Take it easy today'}
                </p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  {todayStatus?.plan_day?.description ||
                    'You can rest today and come back for your next scheduled workout.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" as={Link} to="/plans">
                  Review plan
                </Button>
                <Button as={Link} to="/workout">
                  Open workout page
                </Button>
              </div>
            </>
          ) : (
            <EmptyState
              title="No active plan yet"
              message="Pick a workout plan to get a full weekly schedule and workout guidance."
              actionLabel="Choose a plan"
              onAction={() => {
                navigate('/plans');
              }}
            />
          )}
        </Card>

        <Card
          title="Current plan"
          subtitle="Your active plan at a glance."
          contentClassName="space-y-4"
        >
          {currentPlan ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xl font-semibold tracking-tight text-text-primary">
                    {currentPlan.name}
                  </p>
                  <p className="mt-1 text-sm text-text-secondary">
                    {currentPlan.category?.name || 'Workout plan'} · {currentPlan.days_per_week} days/week
                  </p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Active
                </span>
              </div>
              <p className="text-sm leading-6 text-text-secondary">
                {currentPlan.description || 'A structured plan to keep you moving with less guesswork.'}
              </p>
              <div className="flex flex-wrap gap-2">
                {currentPlanSchedule.slice(0, 7).map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text-secondary"
                  >
                    {item.weekday?.name || `Day ${item.weekday?.id || ''}`} · {item.plan_day?.title || 'Workout'}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button as={Link} to={`/plans/${currentPlan.id}`}>
                  View plan
                </Button>
                <Button variant="secondary" as={Link} to="/workout">
                  Go to workout
                </Button>
              </div>
            </>
          ) : (
            <EmptyState
              title="No active plan"
              message="Select a workout plan and activate it to unlock your weekly schedule."
              actionLabel="View plans"
              onAction={() => {
                navigate('/plans');
              }}
            />
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card
          title="Weight progress"
          subtitle="A minimal snapshot of your current direction."
          contentClassName="space-y-4"
        >
          {goalProgress || dashboard?.current_weight ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-surfaceMuted px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">
                    Current weight
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {formatWeight(dashboard?.current_weight, profile?.current_weight_unit || profile?.goal_weight_unit || 'kg')}
                  </p>
                </div>
                <div className="rounded-2xl bg-surfaceMuted px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">
                    Goal weight
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {formatWeight(goalProgress?.goal_weight, profile?.goal_weight_unit || 'kg')}
                  </p>
                </div>
                <div className="rounded-2xl bg-surfaceMuted px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">
                    To goal
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {formatSignedNumber(goalProgress?.difference_to_goal, profile?.goal_weight_unit || 'kg')}
                  </p>
                </div>
                <div className="rounded-2xl bg-surfaceMuted px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">
                    Total change
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
                    {formatSignedNumber(goalProgress?.total_change, profile?.current_weight_unit || 'kg')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setIsWeightLogModalOpen(true)}>
                  Add weight log
                </Button>
                <Button variant="secondary" as={Link} to="/progress">
                  See progress
                </Button>
              </div>
            </>
          ) : (
            <EmptyState
              title="No weight data yet"
              message="Add today's weight to start seeing weight progress here."
              actionLabel="Add weight log"
              onAction={() => {
                setIsWeightLogModalOpen(true);
              }}
            />
          )}
        </Card>

        <Card title="Recent workouts" subtitle="Your latest completed sessions.">
          {recentWorkouts.length > 0 ? (
            <div className="space-y-3">
              {recentWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  className="rounded-2xl border border-border bg-surface px-4 py-4 shadow-insetSoft"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-text-primary">
                        {workout.workout_plan_day?.title || 'Workout session'}
                      </p>
                      <p className="mt-1 text-sm text-text-secondary">
                        {formatDate(workout.completed_at || workout.started_at)} ·{' '}
                        {workout.scheduled_weekday?.name || 'Scheduled session'}
                      </p>
                    </div>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      {workout.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-text-secondary">
                    <span>{formatDuration(workout.duration_seconds)}</span>
                    <span>
                      {workout.total_volume !== null && workout.total_volume !== undefined
                        ? `Volume ${formatNumber(workout.total_volume, 0)}`
                        : 'Volume n/a'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No completed workouts yet" message="Once you finish a workout, it will show up here." />
          )}
        </Card>
      </div>

      <WeightLogModal
        isOpen={isWeightLogModalOpen}
        onClose={() => setIsWeightLogModalOpen(false)}
        onSuccess={handleWeightLogSuccess}
        defaultUnit={defaultWeightUnit}
        defaultRecordedOn={serverToday ? new Date(serverToday).toISOString().slice(0, 10) : ''}
      />
    </div>
  );
}

export default HomePage;
