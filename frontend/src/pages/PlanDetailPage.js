import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import Toast from '../components/feedback/Toast';
import Button from '../components/ui/Button';
import {
  cancelMyPlanEnrollment,
  createMyPlanEnrollment,
  createMyPlanSchedule,
  getCurrentPlan,
  getWorkoutPlan,
  getWorkoutPlanDays,
  getWorkoutPlanDayExercises,
  replaceMyPlanSchedule,
} from '../services/plans';
import { getApiErrorDetails, getApiErrorMessage } from '../utils/apiError';
import { formatDateForInput } from '../utils/formatters';

const weekdayOptions = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 7, label: 'Sun' },
];

function formatSetSummary(item) {
  const summary = item?.target_set_summary;
  if (!summary?.set_count) {
    return 'Open prescription';
  }

  const reps =
    summary.target_reps_min && summary.target_reps_max
      ? `${summary.target_reps_min}-${summary.target_reps_max} reps`
      : summary.target_reps_min
        ? `${summary.target_reps_min} reps`
        : 'Reps open';

  return `${summary.set_count} sets x ${reps}`;
}

function PlanDetailPage() {
  const navigate = useNavigate();
  const { planId } = useParams();
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [selectedDayId, setSelectedDayId] = useState(null);
  const [dayExercisesByDay, setDayExercisesByDay] = useState({});
  const [currentPlan, setCurrentPlan] = useState(null);
  const [selectedWeekdays, setSelectedWeekdays] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [activationError, setActivationError] = useState('');
  const [isActivating, setIsActivating] = useState(false);

  const requiredScheduleDays = Number(plan?.days_per_week || days.length || 0) || days.length;

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const [planResult, daysResult, currentPlanResult] = await Promise.allSettled([
          getWorkoutPlan(planId),
          getWorkoutPlanDays(planId),
          getCurrentPlan().catch((currentPlanError) => {
            if (currentPlanError?.response?.status === 401 || currentPlanError?.response?.status === 403) {
              return null;
            }

            if (currentPlanError?.response?.status === 404) {
              return null;
            }
            throw currentPlanError;
          }),
        ]);

        if (!isMounted) {
          return;
        }

        const nextDays = daysResult.status === 'fulfilled' ? daysResult.value || [] : [];
        const matchingPlan = planResult.status === 'fulfilled' ? planResult.value?.plan || planResult.value || null : null;
        const exerciseResults = await Promise.allSettled(
          nextDays.map(async (day) => {
            const result = await getWorkoutPlanDayExercises(planId, day.id);
            return result || [];
          })
        );

        if (!isMounted) {
          return;
        }

        const nextDayExercisesByDay = {};
        exerciseResults.forEach((result, index) => {
          const dayId = nextDays[index]?.id;
          if (!dayId) {
            return;
          }

          nextDayExercisesByDay[dayId] = result.status === 'fulfilled' ? result.value : [];
        });

        setPlan(matchingPlan);
        setDays(nextDays);
        setDayExercisesByDay(nextDayExercisesByDay);
        setCurrentPlan(currentPlanResult.status === 'fulfilled' ? currentPlanResult.value : null);
        setSelectedDayId(nextDays[0]?.id || null);
        const nextRequiredScheduleDays = Number(matchingPlan?.days_per_week || nextDays.length || 0) || nextDays.length;
        setSelectedWeekdays(
          weekdayOptions.slice(0, nextRequiredScheduleDays).map((weekday) => weekday.id)
        );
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

  const selectedDay = useMemo(
    () => days.find((day) => day.id === selectedDayId) || null,
    [days, selectedDayId]
  );

  const selectedDayExercises = useMemo(
    () => dayExercisesByDay[selectedDayId] || [],
    [dayExercisesByDay, selectedDayId]
  );

  const totalExercises = useMemo(
    () => Object.values(dayExercisesByDay).reduce((total, exerciseList) => total + exerciseList.length, 0),
    [dayExercisesByDay]
  );

  const selectedWeekdaySet = useMemo(() => new Set(selectedWeekdays), [selectedWeekdays]);
  const weekdaySummary = selectedWeekdays
    .map((weekdayId) => weekdayOptions.find((option) => option.id === weekdayId)?.label)
    .filter(Boolean)
    .join(', ');

  const handleWeekdayToggle = (weekdayId) => {
    setSelectedWeekdays((current) => {
      if (current.includes(weekdayId)) {
        return current.filter((value) => value !== weekdayId);
      }

      if (current.length >= requiredScheduleDays) {
        return current;
      }

      return [...current, weekdayId].sort((left, right) => left - right);
    });
  };

  const handleActivate = async () => {
    setActivationError('');

    if (selectedWeekdays.length !== requiredScheduleDays) {
      setActivationError(`Select ${requiredScheduleDays} workout day${requiredScheduleDays === 1 ? '' : 's'} to continue.`);
      return;
    }

    setIsActivating(true);

    try {
      if (currentPlan?.enrollment?.id) {
        await cancelMyPlanEnrollment(currentPlan.enrollment.id);
      }

      const enrollmentResult = await createMyPlanEnrollment({
        workout_plan_id: Number(planId),
        started_on: formatDateForInput(new Date()),
      });

      const enrollmentId = enrollmentResult?.enrollment?.id || enrollmentResult?.id;
      const items = days.slice(0, requiredScheduleDays).map((day, index) => ({
        workout_plan_day_id: day.id,
        weekday_id: selectedWeekdays[index],
      }));

      try {
        await createMyPlanSchedule(enrollmentId, { items });
      } catch (scheduleError) {
        if (scheduleError?.response?.status === 409) {
          await replaceMyPlanSchedule(enrollmentId, { items });
        } else {
          throw scheduleError;
        }
      }

      navigate('/workout', {
        replace: true,
        state: { message: `${plan?.name || 'Plan'} activated.` },
      });
    } catch (submitError) {
      const details = getApiErrorDetails(submitError);
      if (details.status === 409) {
        setActivationError(
          details.message ||
            'You already have an active plan. Finish or deactivate it before starting another one.'
        );
      } else {
        setActivationError(getApiErrorMessage(submitError) || 'Failed to activate this plan.');
      }
    } finally {
      setIsActivating(false);
    }
  };

  if (status === 'loading') {
    return <Loader label="Loading plan" />;
  }

  if (status === 'error') {
    return <InlineError title="Plan unavailable" message={error?.message || 'Please try again.'} />;
  }

  return (
    <div className="-mx-4 -mt-5 space-y-5 pb-6 sm:-mx-5">
      <div className="border-b border-border px-4 pb-5 pt-4 sm:px-5">
        <div className="mb-5 flex items-center justify-between text-2xl font-black text-text-primary sm:mb-6">
          <Link to="/plans" className="text-4xl leading-none sm:text-5xl" aria-label="Back to plans">
            ‹
          </Link>
          <span className="text-lg sm:text-2xl">
            {currentPlan?.enrollment?.plan?.id === plan?.id ? 'Current plan' : 'Customize'}
          </span>
        </div>
        <div className="rounded-[1.75rem] bg-surface px-4 py-4 shadow-card sm:px-5 sm:py-5">
          <p className="text-center text-[1.55rem] font-black lowercase text-text-muted sm:text-[1.9rem]">
            {plan?.category?.name || 'workout'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm font-black text-text-primary sm:gap-5 sm:text-lg">
            <span className="rounded-full bg-background px-3 py-2">{totalExercises} Exercises</span>
            <span className="rounded-full bg-background px-3 py-2">{plan?.days_per_week || days.length} Days</span>
            <span className="rounded-full bg-background px-3 py-2">{plan?.difficulty_level?.name || 'Gym plan'}</span>
          </div>

          <div className="mt-6 flex gap-3 overflow-x-auto pb-1">
            {days.map((day) => (
              <button
                key={day.id}
                type="button"
                onClick={() => setSelectedDayId(day.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-black uppercase tracking-[0.22em] ${
                  selectedDayId === day.id
                    ? 'bg-brand-400 text-white'
                    : 'bg-background text-text-secondary'
                }`}
              >
                {day.title || `Day ${day.day_number}`}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {selectedDayExercises.map((exercise) => (
              <div key={exercise.id} className="grid gap-4 rounded-[1.3rem] bg-background px-4 py-4 sm:grid-cols-[4.25rem_1fr] sm:items-center">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-surfaceMuted text-xs font-black uppercase text-brand-400">
                  {exercise.exercise?.primary_muscle_group?.code || 'Lift'}
                </div>
                <div>
                  <p className="text-lg font-black leading-tight text-text-primary sm:text-xl">
                    {exercise.exercise?.name}
                  </p>
                  <p className="mt-1 text-sm text-text-secondary">
                    {formatSetSummary(exercise)}
                  </p>
                </div>
              </div>
            ))}

            {!selectedDayExercises.length ? (
              <p className="rounded-[1.3rem] bg-background px-4 py-5 text-sm text-text-secondary">
                No exercises were returned for {selectedDay?.title || 'this day'}.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <section className="px-4 sm:px-5">
        {activationError ? <Toast tone="error" title="Plan activation failed" message={activationError} /> : null}

        <div className="rounded-[1.75rem] bg-surface px-4 py-4 shadow-card sm:px-5 sm:py-5">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">Schedule</p>
          <h2 className="mt-3 text-2xl font-black leading-tight text-text-primary sm:text-3xl">
            Pick {requiredScheduleDays} workout day{requiredScheduleDays === 1 ? '' : 's'}
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            Choose the weekdays you want this plan to run on. You can replace your current active plan here too.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {weekdayOptions.map((weekday) => (
              <button
                key={weekday.id}
                type="button"
                onClick={() => handleWeekdayToggle(weekday.id)}
                className={`rounded-2xl px-3 py-4 text-center text-base font-black sm:text-lg ${
                  selectedWeekdaySet.has(weekday.id)
                    ? 'bg-brand-400 text-white'
                    : 'bg-background text-text-secondary'
                }`}
              >
                {weekday.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-text-muted">
            Selected: {weekdaySummary || 'No days yet'}
          </p>

          <Button
            className="mt-6 w-full bg-brand-400 py-4 text-2xl font-black italic text-white hover:bg-brand-500"
            loading={isActivating}
            onClick={handleActivate}
          >
            {currentPlan?.enrollment?.plan?.id === plan?.id ? 'UPDATE SCHEDULE' : 'START WORKOUT PLAN'}
          </Button>
        </div>
      </section>
    </div>
  );
}

export default PlanDetailPage;
