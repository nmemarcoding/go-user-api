import { useEffect, useMemo, useState } from 'react';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import Toast from '../components/feedback/Toast';
import EmptyState from '../components/feedback/EmptyState';
import Button from '../components/ui/Button';
import WeightHistoryChart from '../components/progress/WeightHistoryChart';
import RecentWeightLogsList from '../components/progress/RecentWeightLogsList';
import WeightLogModal from '../components/weight/WeightLogModal';
import {
  getBodyMetricTrendsWithMeta,
  getLatestBodyMetricWithMeta,
  getProgressFrequency,
  getProgressOverview,
  getWorkoutHistorySummary,
} from '../services/progress';
import {
  formatDateForInput,
  formatDateWithOffset,
  formatDuration,
  formatNumber,
  formatSignedNumber,
  formatWeight,
} from '../utils/formatters';

function ProgressPage() {
  const [activeTab, setActiveTab] = useState('body');
  const [latestSummary, setLatestSummary] = useState(null);
  const [weightLogs, setWeightLogs] = useState([]);
  const [progressOverview, setProgressOverview] = useState(null);
  const [workoutSummary, setWorkoutSummary] = useState(null);
  const [frequencyItems, setFrequencyItems] = useState([]);
  const [serverToday, setServerToday] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const loadProgress = async () => {
    setStatus('loading');
    setError(null);

    try {
      const [latestResult, trendsResult, overviewResult, historyResult, frequencyResult] = await Promise.all([
        getLatestBodyMetricWithMeta(),
        getBodyMetricTrendsWithMeta(),
        getProgressOverview().catch(() => null),
        getWorkoutHistorySummary().catch(() => null),
        getProgressFrequency().catch(() => null),
      ]);

      setLatestSummary(latestResult.data || null);
      setWeightLogs(trendsResult.data?.items || []);
      setProgressOverview(overviewResult || null);
      setWorkoutSummary(historyResult || null);
      setFrequencyItems(frequencyResult?.items || []);
      setServerToday(latestResult.serverDate || trendsResult.serverDate || '');
      setStatus('loaded');
    } catch (loadError) {
      setError(loadError);
      setStatus('error');
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);

  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSuccessMessage('');
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const chartData = useMemo(
    () =>
      [...weightLogs]
        .slice()
        .reverse()
        .map((item) => ({
          label: formatDateWithOffset(item.recorded_on, 1),
          weight: Number(item.weight_value),
        })),
    [weightLogs]
  );

  const unit = weightLogs[0]?.weight_unit || 'kg';
  const maxFrequencyCount = frequencyItems.reduce(
    (max, item) => Math.max(max, Number(item?.workout_count || 0)),
    0
  );
  const completionRate = workoutSummary?.total_workouts
    ? (Number(workoutSummary.completed_workouts || 0) / Number(workoutSummary.total_workouts || 1)) * 100
    : null;
  const averageWorkoutDuration = workoutSummary?.completed_workouts
    ? Math.round(Number(workoutSummary.total_duration_seconds || 0) / Number(workoutSummary.completed_workouts || 1))
    : null;
  const completionPercent = latestSummary?.goal_weight && latestSummary?.current_weight
    ? Math.max(
        0,
        Math.min(
          100,
          ((Number(latestSummary.starting_weight || latestSummary.current_weight) - Number(latestSummary.current_weight)) /
            Math.max(
              1,
              Number(latestSummary.starting_weight || latestSummary.current_weight) - Number(latestSummary.goal_weight)
            )) *
            100
        )
      )
    : 0;

  if (status === 'loading') {
    return <Loader label="Loading progress" />;
  }

  if (status === 'error') {
    return <InlineError title="Progress unavailable" message={error?.message || 'Please try again.'} />;
  }

  return (
    <div className="space-y-5 pb-5">
      {successMessage ? <Toast tone="success" title="Saved" message={successMessage} /> : null}

      <section className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
        <div className="rounded-full bg-background p-2">
          <div className="grid grid-cols-2 gap-2 text-center">
            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`rounded-[1.2rem] px-4 py-3 text-2xl font-black ${
                activeTab === 'activity'
                  ? 'bg-surfaceMuted text-text-primary'
                  : 'text-text-secondary'
              }`}
            >
              Activity
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('body')}
              className={`rounded-[1.2rem] px-4 py-3 text-2xl font-black ${
                activeTab === 'body'
                  ? 'bg-surfaceMuted text-text-primary'
                  : 'text-text-secondary'
              }`}
            >
              Body
            </button>
          </div>
        </div>

        {activeTab === 'body' ? (
          <>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-[1.3rem] bg-background px-4 py-4">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">Current</p>
                <p className="mt-3 text-3xl font-black text-text-primary">
                  {formatWeight(latestSummary?.current_weight, unit)}
                </p>
              </div>
              <div className="rounded-[1.3rem] bg-background px-4 py-4">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">Goal</p>
                <p className="mt-3 text-3xl font-black text-text-primary">
                  {formatWeight(latestSummary?.goal_weight, unit)}
                </p>
              </div>
              <div className="rounded-[1.3rem] bg-background px-4 py-4">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">Goal delta</p>
                <p className="mt-3 text-3xl font-black text-brand-400">
                  {formatSignedNumber(latestSummary?.difference_to_goal, unit)}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-[1.3rem] bg-background px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">Progress</p>
                  <p className="mt-2 text-3xl font-black text-text-primary">
                    {formatNumber(completionPercent, 0)}%
                  </p>
                </div>
                <Button
                  className="bg-brand-400 px-5 py-3 text-lg font-black text-white hover:bg-brand-500"
                  onClick={() => setIsWeightModalOpen(true)}
                >
                  Add weight
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-5 rounded-[1.3rem] bg-background px-4 py-4 text-center">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">Activity focus</p>
            <p className="mt-2 text-lg font-black text-text-primary">
              See your workouts, consistency, and training momentum below.
            </p>
          </div>
        )}
      </section>

      {activeTab === 'activity' ? (
        <section className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">Activity snapshot</p>
            <h2 className="mt-2 text-3xl font-black text-text-primary">Training momentum</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <div className="rounded-[1.2rem] bg-background px-4 py-4">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Streak</p>
            <p className="mt-2 text-2xl font-black text-text-primary">
              {formatNumber(progressOverview?.current_streak, 0)}
            </p>
          </div>
          <div className="rounded-[1.2rem] bg-background px-4 py-4">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Workouts</p>
            <p className="mt-2 text-2xl font-black text-text-primary">
              {formatNumber(progressOverview?.workouts_completed, 0)}
            </p>
          </div>
          <div className="rounded-[1.2rem] bg-background px-4 py-4">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Completion</p>
            <p className="mt-2 text-2xl font-black text-text-primary">
              {completionRate === null ? '—' : `${formatNumber(completionRate, 0)}%`}
            </p>
          </div>
          <div className="rounded-[1.2rem] bg-background px-4 py-4">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Avg time</p>
            <p className="mt-2 text-2xl font-black text-text-primary">
              {averageWorkoutDuration === null ? '—' : formatDuration(averageWorkoutDuration)}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-[1.3rem] bg-background px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-text-muted">12-week consistency</p>
            <span className="text-xs font-semibold text-text-secondary">workouts per week</span>
          </div>

          {frequencyItems.length ? (
            <div className="grid grid-cols-12 items-end gap-1.5">
              {frequencyItems.map((item) => {
                const count = Number(item.workout_count || 0);
                const ratio = maxFrequencyCount > 0 ? count / maxFrequencyCount : 0;
                const heightPx = Math.max(8, Math.round(ratio * 52));

                return (
                  <div key={item.period_start} className="group flex flex-col items-center">
                    <div
                      className={`w-full rounded-t-md ${count > 0 ? 'bg-brand-400' : 'bg-surfaceMuted'}`}
                      style={{ height: `${heightPx}px` }}
                      title={`${formatDateWithOffset(item.period_start, 1)}: ${count} workout${count === 1 ? '' : 's'}`}
                    />
                    <span className="mt-1 text-[10px] font-semibold text-text-muted group-hover:text-text-primary">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No completed workouts yet" message="Finish workouts to unlock weekly consistency." />
          )}
        </div>
        </section>
      ) : null}

      {activeTab === 'body' ? (
        <section className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">Weight history</p>
            <h2 className="mt-2 text-3xl font-black text-text-primary">Body progress</h2>
          </div>
          <span className="rounded-full bg-background px-3 py-1 text-sm font-black text-text-secondary">
            {weightLogs.length} log{weightLogs.length === 1 ? '' : 's'}
          </span>
        </div>

        {weightLogs.length ? (
          <WeightHistoryChart data={chartData} unit={unit} />
        ) : (
          <EmptyState title="No weight logs yet" message="Add your first weight entry to unlock the chart." />
        )}
        </section>
      ) : null}

      {activeTab === 'body' ? <RecentWeightLogsList items={weightLogs.slice(0, 5)} /> : null}

      <WeightLogModal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        onSuccess={async () => {
          setIsWeightModalOpen(false);
          setSuccessMessage('Weight log added.');
          await loadProgress();
        }}
        defaultUnit={unit}
        defaultRecordedOn={serverToday ? formatDateForInput(new Date(serverToday)) : ''}
      />
    </div>
  );
}

export default ProgressPage;
