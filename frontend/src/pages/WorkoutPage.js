import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import EmptyState from '../components/feedback/EmptyState';
import Toast from '../components/feedback/Toast';
import Button from '../components/ui/Button';
import RemoteImage from '../components/ui/RemoteImage';
import CompletionPopup from '../components/workout/CompletionPopup';
import RestTimerWidget from '../components/workout/RestTimerWidget';
import { useElapsedTimer } from '../hooks/useElapsedTimer';
import { useRestTimer } from '../hooks/useRestTimer';
import {
  cancelWorkoutSession,
  completeWorkoutSession,
  getExerciseStats,
  getWorkoutHistory,
  getTodayWorkoutSession,
  startWorkoutSession,
  updateWorkoutSessionExerciseSet,
} from '../services/workouts';
import { getCurrentPlan, getTodayWorkoutStatus, getWorkoutPlanDays } from '../services/plans';
import { formatDuration, formatNumber, formatWeight } from '../utils/formatters';
import { getCurrentWeekRange } from '../utils/week';


function WorkoutPage() {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [todayStatus, setTodayStatus] = useState(null);
  const [planDays, setPlanDays] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.message || '');
  const [isStartingDayId, setIsStartingDayId] = useState(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isAbandoning, setIsAbandoning] = useState(false);
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);
  const [showAllSheet, setShowAllSheet] = useState(false);
  const [viewingExerciseIndex, setViewingExerciseIndex] = useState(0);
  const [pendingSetId, setPendingSetId] = useState(null);
  const [setDrafts, setSetDrafts] = useState({});
  const [setValidationErrors, setSetValidationErrors] = useState({});
  const [highlightedSetKey, setHighlightedSetKey] = useState('');
  const [exerciseStatsMap, setExerciseStatsMap] = useState({});
  const [completionPopup, setCompletionPopup] = useState(null);
  const [completedThisWeekDayIds, setCompletedThisWeekDayIds] = useState([]);

  // Live workout duration, driven by the session start time.
  const elapsedSeconds = useElapsedTimer(session?.started_at);

  // Floating rest timer (countdown, auto-expand, drag-to-move). When the rest
  // naturally finishes we highlight the next pending set.
  const {
    restTimer,
    setRestTimer,
    restTimerMinimized,
    setRestTimerMinimized,
    restTimerPos,
    restWidgetRef,
    restDragRef,
    handleRestPointerDown,
    handleRestPointerMove,
    handleRestPointerUp,
  } = useRestTimer({ onRestComplete: setHighlightedSetKey });

  const loadWorkoutPage = useCallback(async () => {
    setStatus('loading');
    setError(null);

    try {
      const { startDate, endDate } = getCurrentWeekRange();
      const [sessionResult, currentPlanResult, todayStatusResult, statsResult, historyResult] = await Promise.all([
        getTodayWorkoutSession(),
        getCurrentPlan().catch((currentPlanError) => {
          if (currentPlanError?.response?.status === 404) {
            return null;
          }
          throw currentPlanError;
        }),
        getTodayWorkoutStatus().catch((todayStatusError) => {
          if (todayStatusError?.response?.status === 404) {
            return null;
          }
          throw todayStatusError;
        }),
        getExerciseStats().catch(() => null),
        getWorkoutHistory({ status: 'completed', start_date: startDate, end_date: endDate, per_page: 100 }).catch(
          () => null
        ),
      ]);
      const statsItems = statsResult?.items || [];
      const nextStatsMap = {};
      statsItems.forEach((item) => {
        if (item.exercise?.id) {
          nextStatsMap[item.exercise.id] = {
            value: item.last_weight_value,
            unit: item.last_weight_unit || 'lb',
          };
        }
      });
      setExerciseStatsMap(nextStatsMap);

      const nextCurrentPlan = currentPlanResult;
      setSession(sessionResult?.session || null);
      setCurrentPlan(nextCurrentPlan);
      setTodayStatus(todayStatusResult);
      setCompletedThisWeekDayIds(
        (historyResult?.items || [])
          .map((item) => item?.workout_plan_day_id)
          .filter((value) => Number.isFinite(Number(value)))
      );

      if (nextCurrentPlan?.enrollment?.plan?.id) {
        const daysResult = await getWorkoutPlanDays(nextCurrentPlan.enrollment.plan.id);
        setPlanDays(Array.isArray(daysResult) ? daysResult : daysResult?.items || []);
      } else {
        setPlanDays([]);
      }

      setStatus('loaded');
    } catch (loadError) {
      setError(loadError);
      setStatus('error');
    }
  }, []);

  const displayTodayStatus = todayStatus;

  // Map each plan day to the weekday(s) it is scheduled on, from the active
  // enrollment's schedule (currentPlan.schedule = [{ weekday, plan_day }]).
  const scheduledWeekdaysByDayId = useMemo(() => {
    const map = {};
    (currentPlan?.schedule || []).forEach((item) => {
      const dayId = item?.plan_day?.id;
      const weekday = item?.weekday;
      if (!dayId || !weekday?.name) {
        return;
      }
      if (!map[dayId]) {
        map[dayId] = [];
      }
      map[dayId].push(weekday);
    });
    Object.keys(map).forEach((dayId) => {
      map[dayId] = map[dayId]
        .filter((weekday, index, list) => list.findIndex((other) => other.id === weekday.id) === index)
        .sort((left, right) => Number(left.sort_order ?? left.id ?? 0) - Number(right.sort_order ?? right.id ?? 0));
    });
    return map;
  }, [currentPlan]);

  useEffect(() => {
    loadWorkoutPage();
  }, [loadWorkoutPage]);

  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSuccessMessage('');
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    if (!session?.exercises?.length) {
      setSetDrafts({});
      return;
    }

    setSetDrafts((current) => {
      const nextDrafts = { ...current };

      session.exercises.forEach((exercise) => {
        (exercise.sets || []).forEach((set) => {
          const backendWeight = exerciseStatsMap[exercise.exercise?.id];
          nextDrafts[set.id] = nextDrafts[set.id] || {
            actualWeightValue:
              set.actual_weight_value ?? set.target_weight_value ?? backendWeight?.value ?? '',
            actualWeightUnit:
              set.actual_weight_unit || set.target_weight_unit || backendWeight?.unit || 'lb',
          };
        });
      });

      return nextDrafts;
    });
  }, [session, exerciseStatsMap]);

  useEffect(() => {
    if (!highlightedSetKey) {
      return;
    }
    const el = document.querySelector(`[data-set-key="${highlightedSetKey}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedSetKey]);

  const sessionProgress = useMemo(() => {
    const exercises = session?.exercises || [];
    const sets = exercises.flatMap((exercise) => exercise.sets || []);
    const totalSets = sets.length;
    const completedSets = sets.filter((set) => set.is_completed).length;
    const targetReps = sets.reduce((sum, set) => sum + Number(set.target_reps_max || set.target_reps_min || 0), 0);
    const actualReps = sets
      .filter((set) => set.is_completed)
      .reduce((sum, set) => sum + Number(set.actual_reps || 0), 0);
    const liveVolume = sets
      .filter((set) => set.is_completed)
      .reduce((sum, set) => {
        const weight = Number(set.actual_weight_value || 0);
        const reps = Number(set.actual_reps || 0);
        return sum + weight * reps;
      }, 0);

    return {
      totalSets,
      completedSets,
      totalExercises: exercises.length,
      completedExercises: exercises.filter((exercise) => (exercise.sets || []).every((set) => set.is_completed)).length,
      targetReps,
      actualReps,
      liveVolume,
      activeExerciseIndex: exercises.findIndex((ex) => (ex.sets || []).some((s) => !s.is_completed)),
    };
  }, [session]);

  const orderedSets = useMemo(
    () =>
      (session?.exercises || []).flatMap((exercise) =>
        (exercise.sets || []).map((set) => ({
          exerciseId: exercise.id,
          setId: set.id,
          key: `${exercise.id}:${set.id}`,
          isCompleted: set.is_completed,
        }))
      ),
    [session]
  );

  const handleStartWorkout = async (workoutPlanDayId) => {
    if (!currentPlan?.enrollment?.id) {
      setActionError('Activate a plan first.');
      return;
    }

    setActionError('');
    setIsStartingDayId(workoutPlanDayId);

    try {
      const result = await startWorkoutSession({
        user_plan_enrollment_id: currentPlan.enrollment.id,
        workout_plan_day_id: workoutPlanDayId,
      });

      setSession(result?.session || null);
      setSuccessMessage('Workout started.');
      await loadWorkoutPage();
    } catch (startError) {
      setActionError(startError?.message || 'Failed to start workout.');
    } finally {
      setIsStartingDayId(null);
    }
  };

  const handleSetDraftChange = (exerciseId, setId, exerciseCatalogId, field, value) => {
    setSetValidationErrors((current) => {
      if (!current[setId]) {
        return current;
      }
      const next = { ...current };
      delete next[setId];
      return next;
    });

    setSetDrafts((current) => {
      const nextDrafts = { ...current };
      const exercise = (session?.exercises || []).find((item) => item.id === exerciseId);
      const exerciseSets = exercise?.sets || [];
      const setIndex = exerciseSets.findIndex((item) => item.id === setId);

      if (setIndex === -1) {
        return current;
      }

      const propagatedUnit =
        field === 'actualWeightUnit'
          ? value
          : current[setId]?.actualWeightUnit ||
            exerciseSets[setIndex]?.actual_weight_unit ||
            exerciseSets[setIndex]?.target_weight_unit ||
            'lb';

      exerciseSets.slice(setIndex).forEach((exerciseSet) => {
        nextDrafts[exerciseSet.id] = {
          ...(nextDrafts[exerciseSet.id] || {}),
          ...(field === 'actualWeightValue'
            ? { actualWeightValue: value }
            : { actualWeightValue: nextDrafts[exerciseSet.id]?.actualWeightValue ?? '' }),
          ...(field === 'actualWeightUnit'
            ? { actualWeightUnit: value }
            : { actualWeightUnit: propagatedUnit }),
        };
      });

      return nextDrafts;
    });
  };

  // Keep viewingExerciseIndex in sync with the active exercise
  useEffect(() => {
    const idx = sessionProgress.activeExerciseIndex;
    if (idx !== -1) {
      setViewingExerciseIndex(idx);
    }
  }, [sessionProgress.activeExerciseIndex]);

  // Auto-snap back to active exercise when the browsed exercise is fully done
  useEffect(() => {
    const exercises = session?.exercises || [];
    const activeIdx = sessionProgress.activeExerciseIndex;
    if (activeIdx === -1 || viewingExerciseIndex === activeIdx) {
      return;
    }
    const viewingEx = exercises[viewingExerciseIndex];
    if (!viewingEx) {
      return;
    }
    const allDone = (viewingEx.sets || []).length > 0 && (viewingEx.sets || []).every((s) => s.is_completed);
    if (allDone) {
      setViewingExerciseIndex(activeIdx);
    }
  }, [session, viewingExerciseIndex, sessionProgress.activeExerciseIndex]);

  const handleToggleSet = async (exerciseId, exerciseCatalogId, set) => {
    if (!session?.id) {
      return;
    }

    setActionError('');
    const currentExercise = session.exercises?.find((ex) => ex.id === exerciseId);
    const currentSet = currentExercise?.sets?.find((s) => s.id === set.id) || set;
    const setDraft = setDrafts[set.id] || {};
    const isCompleting = !currentSet.is_completed;
    const actualWeightValue =
      setDraft.actualWeightValue === '' || setDraft.actualWeightValue === null || setDraft.actualWeightValue === undefined
        ? null
        : Number(setDraft.actualWeightValue);
    const actualWeightUnit =
      setDraft.actualWeightUnit || currentSet.actual_weight_unit || currentSet.target_weight_unit || 'lb';
    const currentSetIndex = orderedSets.findIndex((item) => item.setId === set.id);
    const nextPendingSet = orderedSets
      .slice(currentSetIndex + 1)
      .find((item) => !item.isCompleted);
    const sanitizedActualWeightValue =
      actualWeightValue !== null && Number.isFinite(actualWeightValue) && actualWeightValue > 0 ? actualWeightValue : null;
    const restSeconds = Number(currentSet.rest_seconds_planned || currentSet.rest_seconds_actual || 0);

    if (isCompleting && (setDraft.actualWeightValue === '' || setDraft.actualWeightValue === null || setDraft.actualWeightValue === undefined)) {
      setSetValidationErrors((current) => ({
        ...current,
        [set.id]: 'Enter a weight before marking this set complete.',
      }));
      return;
    }

    if (
      isCompleting &&
      sanitizedActualWeightValue === null &&
      setDraft.actualWeightValue !== '' &&
      setDraft.actualWeightValue !== null
    ) {
      setSetValidationErrors((current) => ({
        ...current,
        [set.id]: 'Weight must be greater than 0.',
      }));
      return;
    }

    setSetValidationErrors((current) => {
      if (!current[set.id]) {
        return current;
      }
      const next = { ...current };
      delete next[set.id];
      return next;
    });

    setPendingSetId(set.id);
    setHighlightedSetKey('');

    try {
      await updateWorkoutSessionExerciseSet(session.id, exerciseId, set.id, {
        actual_reps: currentSet?.actual_reps ?? currentSet?.target_reps_max ?? currentSet?.target_reps_min ?? 0,
        actual_weight_value: sanitizedActualWeightValue,
        actual_weight_unit: sanitizedActualWeightValue !== null ? actualWeightUnit : null,
        rest_seconds_actual: currentSet?.rest_seconds_actual ?? currentSet?.rest_seconds_planned ?? null,
        is_completed: !currentSet?.is_completed,
        completed_at: !currentSet?.is_completed ? new Date().toISOString() : null,
      });
      if (isCompleting && restSeconds > 0) {
        setRestTimerMinimized(true);
        setRestTimer({
          setId: set.id,
          secondsLeft: restSeconds,
          totalSeconds: restSeconds,
          nextSetKey: nextPendingSet?.key || '',
        });
      } else if (isCompleting) {
        setHighlightedSetKey(nextPendingSet?.key || '');
      } else {
        setRestTimer(null);
      }
      await loadWorkoutPage();
    } catch (updateError) {
      setActionError(updateError?.message || 'Failed to update set.');
    } finally {
      setPendingSetId(null);
    }
  };

  const handleAbandonWorkout = async () => {
    if (!session?.id) {
      return;
    }

    setIsAbandoning(true);
    setShowAbandonConfirm(false);

    try {
      await cancelWorkoutSession(session.id);
      await loadWorkoutPage();
    } catch (abandonError) {
      setActionError(abandonError?.message || 'Failed to exit workout.');
    } finally {
      setIsAbandoning(false);
    }
  };

  const handleCompleteWorkout = async () => {
    if (!session?.id) {
      return;
    }

    const completionSnapshot = {
      planName: currentPlan?.enrollment?.plan?.name || 'Workout',
      durationSeconds: elapsedSeconds,
      totalVolume: sessionProgress.liveVolume,
      totalReps: sessionProgress.actualReps,
      completedSets: sessionProgress.completedSets,
      totalSets: sessionProgress.totalSets,
      completedExercises: sessionProgress.completedExercises,
      totalExercises: sessionProgress.totalExercises,
    };

    setActionError('');
    setIsCompleting(true);

    try {
      await completeWorkoutSession(session.id);
      setSuccessMessage('Workout completed.');
      setCompletionPopup(completionSnapshot);
      await loadWorkoutPage();
    } catch (completeError) {
      setActionError(completeError?.message || 'Failed to complete workout.');
    } finally {
      setIsCompleting(false);
    }
  };

  // Auto-complete when every set across all exercises is done
  useEffect(() => {
    if (
      session?.id &&
      sessionProgress.totalSets > 0 &&
      sessionProgress.completedSets === sessionProgress.totalSets &&
      !isCompleting
    ) {
      handleCompleteWorkout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionProgress.completedSets, sessionProgress.totalSets, session?.id]);

  const completionPopupElement = (
    <CompletionPopup popup={completionPopup} onClose={() => setCompletionPopup(null)} />
  );

  if (status === 'loading') {
    return (
      <>
        <Loader label="Loading workout" />
        {completionPopupElement}
      </>
    );
  }

  if (status === 'error') {
    return (
      <>
        <InlineError title="Workout unavailable" message={error?.message || 'Please try again.'} />
        {completionPopupElement}
      </>
    );
  }

  if (session?.id) {
    const exercises = session.exercises || [];
    const viewingExercise = exercises[viewingExerciseIndex] || exercises[0];
    // Find the next incomplete exercise after the one being viewed
    const nextIncompleteExercise = exercises.slice(viewingExerciseIndex + 1).find(
      (ex) => (ex.sets || []).some((s) => !s.is_completed)
    ) || null;
    const activeIdx = sessionProgress.activeExerciseIndex;
    const isViewingActive = viewingExerciseIndex === (activeIdx === -1 ? exercises.length - 1 : activeIdx);
    // True when the current exercise is the last one with incomplete sets
    const isLastIncomplete = isViewingActive && nextIncompleteExercise === null && activeIdx !== -1;

    return (
      <div className="-mx-4 -mt-5 pb-5 sm:-mx-5">
        {successMessage ? <Toast tone="success" title="Saved" message={successMessage} /> : null}
        {actionError ? <Toast tone="error" title="Workout error" message={actionError} /> : null}

        {/* Header */}
        <div className="border-b border-border px-4 pb-4 pt-4 sm:px-5">
          <div className="flex items-center justify-between text-xl font-black text-text-primary">
            <button type="button" onClick={() => setShowAbandonConfirm(true)} className="text-text-muted hover:text-red-400 transition-colors">
              Exit
            </button>
            <span className="text-text-secondary text-base">
              {sessionProgress.completedSets}/{sessionProgress.totalSets} sets done
            </span>
            <button
              type="button"
              onClick={() => setShowAllSheet(true)}
              className="text-sm font-black uppercase tracking-widest text-brand-400"
            >
              All ({exercises.length})
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 bg-surface px-5 py-3 text-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Time</p>
            <p className="mt-1 text-xl font-black">{formatDuration(elapsedSeconds)}</p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Volume</p>
            <p className="mt-1 text-xl font-black">{formatWeight(sessionProgress.liveVolume, 'lb', 0)}</p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Reps</p>
            <p className="mt-1 text-xl font-black">{formatNumber(sessionProgress.actualReps, 0)}</p>
          </div>
        </div>

        <section className="space-y-4 px-4 py-4 sm:px-5">

          {/* Viewing indicator when browsing a non-active exercise */}
          {!isViewingActive && activeIdx !== -1 && (
            <div className="flex items-center justify-between rounded-2xl border border-brand-400/40 bg-brand-400/10 px-4 py-3">
              <p className="text-sm font-black text-brand-400">Browsing — your active exercise is waiting</p>
              <button
                type="button"
                onClick={() => setViewingExerciseIndex(activeIdx)}
                className="rounded-full bg-brand-400 px-4 py-1.5 text-xs font-black text-navy"
              >
                Back
              </button>
            </div>
          )}

          {/* Current exercise card */}
          {viewingExercise && (
            <div className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">
                    {isViewingActive ? 'Current exercise' : `Exercise ${viewingExerciseIndex + 1} of ${exercises.length}`}
                  </p>
                  <p className="mt-2 text-2xl font-black leading-tight text-text-primary">
                    {viewingExercise.exercise_name_snapshot || viewingExercise.exercise?.name}
                  </p>
                  <p className="mt-1 text-sm uppercase tracking-[0.22em] text-text-secondary">
                    {viewingExercise.exercise?.primary_muscle_group?.name || ''}
                  </p>
                </div>
                <span className="rounded-full bg-background px-3 py-1 text-sm font-black text-text-secondary whitespace-nowrap">
                  {viewingExercise.sets?.filter((s) => s.is_completed).length || 0}/{viewingExercise.sets?.length || 0}
                </span>
              </div>

              {/* Exercise image */}
              {viewingExercise.exercise?.thumbnail?.url && (
                <div className="mt-5 rounded-[1.25rem] bg-background overflow-hidden flex items-center justify-center min-h-96 p-4">
                  <RemoteImage
                    src={viewingExercise.exercise.thumbnail.url}
                    alt={viewingExercise.exercise?.name}
                    className="max-w-full max-h-96 object-contain"
                  />
                </div>
              )}

              <div className="mt-5 space-y-3">
                {(viewingExercise.sets || []).map((set) => (
                  <div
                    key={set.id}
                    data-set-key={`${viewingExercise.id}:${set.id}`}
                    className={`rounded-[1.25rem] border px-4 py-4 ${
                      highlightedSetKey === `${viewingExercise.id}:${set.id}`
                        ? 'border-brand-400 ring-2 ring-brand-400/40'
                        : ''
                    } ${
                      set.is_completed
                        ? 'border-brand-500 bg-brand-400 text-navy'
                        : 'border-border bg-background text-text-primary'
                    }`}
                  >
                    <div className="grid gap-4 md:grid-cols-[0.55fr_1fr_0.9fr] md:items-center">
                      <div>
                        <p className="text-sm font-black uppercase tracking-[0.2em]">Set {set.set_number}</p>
                        <p className={`mt-2 text-sm ${set.is_completed ? 'text-text-primary' : 'text-text-secondary'}`}>
                          Rest {formatNumber(set.rest_seconds_planned || 0, 0)}s
                        </p>
                      </div>
                      <div>
                        <p className="text-xl font-black">
                          {set.target_reps_min && set.target_reps_max
                            ? `${set.target_reps_min}-${set.target_reps_max} reps`
                            : `${set.target_reps_min || set.actual_reps || 0} reps`}
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.1"
                            value={setDrafts[set.id]?.actualWeightValue ?? ''}
                            onChange={(event) =>
                              handleSetDraftChange(viewingExercise.id, set.id, viewingExercise.exercise?.id, 'actualWeightValue', event.target.value)
                            }
                            className={`w-24 rounded-xl border px-3 py-2 text-base font-bold outline-none ${
                              setValidationErrors[set.id]
                                ? 'border-red-400 bg-red-50 text-red-700 ring-2 ring-red-200'
                                : set.is_completed
                                  ? 'border-slate-800/20 bg-brand-300 text-navy'
                                  : 'border-border bg-surface text-text-primary'
                            }`}
                            aria-invalid={Boolean(setValidationErrors[set.id])}
                            aria-describedby={setValidationErrors[set.id] ? `weight-error-${set.id}` : undefined}
                            placeholder={set.target_weight_value ? String(set.target_weight_value) : '0'}
                          />
                          <select
                            value={setDrafts[set.id]?.actualWeightUnit || set.actual_weight_unit || set.target_weight_unit || 'lb'}
                            onChange={(event) =>
                              handleSetDraftChange(viewingExercise.id, set.id, viewingExercise.exercise?.id, 'actualWeightUnit', event.target.value)
                            }
                            className={`rounded-xl border px-3 py-2 text-sm font-bold outline-none ${
                              set.is_completed ? 'border-slate-800/20 bg-brand-300 text-navy' : 'border-border bg-surface text-text-primary'
                            }`}
                          >
                            <option value="lb">lb</option>
                            <option value="kg">kg</option>
                          </select>
                        </div>
                        {setValidationErrors[set.id] ? (
                          <p id={`weight-error-${set.id}`} className="mt-2 text-sm font-semibold text-red-500">
                            {setValidationErrors[set.id]}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleSet(viewingExercise.id, viewingExercise.exercise?.id, set)}
                          disabled={pendingSetId === set.id}
                          className={`rounded-full px-5 py-3 text-lg font-black ${
                            set.is_completed ? 'bg-surfaceMuted border border-border text-text-secondary' : 'bg-brand-400 text-navy'
                          }`}
                        >
                          {pendingSetId === set.id ? 'Saving...' : set.is_completed ? 'Undo' : 'Did it'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next exercise preview */}
          {isViewingActive && nextIncompleteExercise && (
            <button
              type="button"
              onClick={() => setViewingExerciseIndex(exercises.indexOf(nextIncompleteExercise))}
              className="w-full rounded-[1.6rem] border border-border bg-surface px-5 py-4 text-left shadow-card opacity-70 hover:opacity-100 transition-opacity"
            >
              <p className="text-xs font-black uppercase tracking-[0.28em] text-text-muted">Up next</p>
              <p className="mt-2 text-xl font-black text-text-primary">
                {nextIncompleteExercise.exercise_name_snapshot || nextIncompleteExercise.exercise?.name}
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                {nextIncompleteExercise.sets?.filter((s) => !s.is_completed).length || 0} sets left · {nextIncompleteExercise.exercise?.primary_muscle_group?.name || ''}
              </p>
              {nextIncompleteExercise.exercise?.thumbnail?.url && (
                <div className="mt-3 rounded-lg bg-background overflow-hidden flex items-center justify-center min-h-48 p-3">
                  <RemoteImage
                    src={nextIncompleteExercise.exercise.thumbnail.url}
                    alt={nextIncompleteExercise.exercise?.name}
                    className="max-w-full max-h-48 object-contain"
                  />
                </div>
              )}
            </button>
          )}

          {isLastIncomplete && (
            <div className="rounded-[1.6rem] border border-brand-400/30 bg-brand-400/10 px-5 py-4 text-center">
              <p className="text-sm font-black uppercase tracking-widest text-brand-400">Last exercise — finish strong!</p>
            </div>
          )}

          <Button
            className="w-full bg-brand-400 py-4 text-2xl font-black italic text-navy hover:bg-brand-500"
            loading={isCompleting}
            onClick={handleCompleteWorkout}
          >
            COMPLETE WORKOUT
          </Button>

          <button
            type="button"
            onClick={() => setShowAbandonConfirm(true)}
            disabled={isAbandoning}
            className="w-full py-3 text-sm font-black uppercase tracking-widest text-text-muted hover:text-red-400 transition-colors"
          >
            {isAbandoning ? 'Exiting...' : 'Exit without saving'}
          </button>
        </section>

        {/* All exercises bottom sheet */}
        {showAllSheet && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-text-primary/60" onClick={() => setShowAllSheet(false)}>
            <div
              className="max-h-[75vh] overflow-y-auto rounded-t-[2rem] bg-surface px-5 pb-8 pt-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-black text-text-primary">All exercises</p>
                <button type="button" onClick={() => setShowAllSheet(false)} className="text-sm font-black text-text-muted">
                  Close
                </button>
              </div>
              <div className="space-y-2">
                {exercises.map((ex, idx) => {
                  const completedCount = (ex.sets || []).filter((s) => s.is_completed).length;
                  const totalCount = ex.sets?.length || 0;
                  const allDone = completedCount === totalCount && totalCount > 0;
                  const isCurrent = idx === (activeIdx === -1 ? exercises.length - 1 : activeIdx);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setViewingExerciseIndex(idx);
                        setShowAllSheet(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                        isCurrent
                          ? 'border-brand-400 bg-brand-400/10'
                          : allDone
                          ? 'border-brand-500/30 bg-brand-400/5 opacity-60'
                          : 'border-border bg-background'
                      }`}
                    >
                      <div>
                        <p className="font-black text-text-primary">{ex.exercise_name_snapshot || ex.exercise?.name}</p>
                        <p className="text-xs text-text-secondary">{ex.exercise?.primary_muscle_group?.name || ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-black ${allDone ? 'text-brand-400' : 'text-text-muted'}`}>
                          {completedCount}/{totalCount}
                        </span>
                        {isCurrent && <span className="rounded-full bg-brand-400 px-2 py-0.5 text-xs font-black text-navy">Now</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {showAbandonConfirm ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/60 px-6">
            <div className="w-full max-w-sm rounded-[2rem] border border-border bg-surface px-6 py-7 text-center shadow-card">
              <p className="text-xs font-black uppercase tracking-[0.3em] text-text-muted">Exit workout</p>
              <h3 className="mt-3 text-2xl font-black text-text-primary">Exit without saving?</h3>
              <p className="mt-2 text-sm text-text-secondary">Your progress won't be saved and this session will be discarded.</p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAbandonConfirm(false)}
                  className="flex-1 rounded-full border border-border py-3 text-sm font-black text-text-primary"
                >
                  Keep going
                </button>
                <button
                  type="button"
                  onClick={handleAbandonWorkout}
                  className="flex-1 rounded-full bg-red-500 py-3 text-sm font-black text-white"
                >
                  Exit
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <RestTimerWidget
          restTimer={restTimer}
          restTimerMinimized={restTimerMinimized}
          setRestTimerMinimized={setRestTimerMinimized}
          restTimerPos={restTimerPos}
          restWidgetRef={restWidgetRef}
          restDragRef={restDragRef}
          setRestTimer={setRestTimer}
          handleRestPointerDown={handleRestPointerDown}
          handleRestPointerMove={handleRestPointerMove}
          handleRestPointerUp={handleRestPointerUp}
          onSkipRest={() => {
            if (restTimer?.nextSetKey) {
              setHighlightedSetKey(restTimer.nextSetKey);
            }
            setRestTimer(null);
          }}
        />
        {completionPopupElement}
      </div>
    );
  }

  if (!currentPlan?.enrollment?.plan) {
    return (
      <>
        <EmptyState
          title="No active workout plan"
          message="Pick a plan first, then come back here to start a workout with real backend data."
          actionLabel="Browse plans"
          onAction={() => {
            window.location.assign('/plans');
          }}
        />
        {completionPopupElement}
      </>
    );
  }

  return (
    <>
      <div className="space-y-5 pb-5">
        {successMessage ? <Toast tone="success" title="Saved" message={successMessage} /> : null}
        {actionError ? <Toast tone="error" title="Workout error" message={actionError} /> : null}

        <section className="space-y-4">
          <div className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">This week</p>
                <h2 className="mt-2 text-3xl font-black leading-tight text-text-primary">
                  {currentPlan?.enrollment?.plan?.name || "Your plan"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Every scheduled day from your active plan is shown below. You can start any day manually if needed.
                </p>
              </div>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {planDays.length} days
              </span>
            </div>
          </div>

          <section className="rounded-[1.6rem] bg-surface px-5 py-5 shadow-card">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">Workout</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-text-primary">
                {displayTodayStatus?.already_completed
                ? "Today's workout is done"
                : displayTodayStatus?.is_workout_day
                  ? "Today is a training day"
                  : "Manual start is still available"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              {displayTodayStatus?.already_completed
                ? `You already completed ${displayTodayStatus?.plan_day?.title || "today's session"}. You can start another day manually if you want extra work.`
                : displayTodayStatus?.is_workout_day
                  ? `Your scheduled workout is ${displayTodayStatus?.plan_day?.title || "ready"}.`
                  : "No workout is scheduled for today, but you can still start any day from your active plan."}
            </p>

            {displayTodayStatus?.is_workout_day && !displayTodayStatus?.already_completed && displayTodayStatus?.plan_day?.id ? (
              <Button
                className="mt-5 w-full bg-brand-400 py-4 text-2xl font-black italic text-navy hover:bg-brand-500"
                loading={isStartingDayId === displayTodayStatus.plan_day.id}
                onClick={() => handleStartWorkout(displayTodayStatus.plan_day.id)}
              >
                START TODAY'S WORKOUT
              </Button>
            ) : null}

            {displayTodayStatus?.already_completed ? (
              <div className="mt-5 rounded-[1.2rem] bg-background px-4 py-4 text-center">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-brand-400">Completed</p>
                <p className="mt-2 text-lg font-black text-text-primary">Nice work. Today's scheduled workout is already finished.</p>
              </div>
            ) : null}
          </section>

          <div className="space-y-3">
            {planDays.map((day) => (
              <div
                key={day.id}
                className={`rounded-[1.5rem] px-5 py-5 shadow-card ${
                  completedThisWeekDayIds.includes(day.id)
                    ? 'border border-brand-400 bg-brand-400/10'
                    : 'bg-surface'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xl font-black text-text-primary">{day.title || `Day ${day.day_number}`}</p>
                      {scheduledWeekdaysByDayId[day.id]?.length ? (
                        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-brand-700">
                          {scheduledWeekdaysByDayId[day.id].map((weekday) => weekday.name).join(' · ')}
                        </span>
                      ) : (
                        <span className="rounded-full bg-background px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-text-muted">
                          Unscheduled
                        </span>
                      )}
                      {completedThisWeekDayIds.includes(day.id) ? (
                        <span className="rounded-full bg-brand-400 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-navy">
                          Done this week
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-text-secondary">
                      {scheduledWeekdaysByDayId[day.id]?.length
                        ? `Scheduled for ${scheduledWeekdaysByDayId[day.id].map((weekday) => weekday.name).join(', ')}.`
                        : completedThisWeekDayIds.includes(day.id)
                          ? 'You already completed this workout this week.'
                          : 'Start this plan day even if it is not on todays schedule.'}
                    </p>
                  </div>
                  <Button
                    className="bg-background px-5 py-3 text-base font-black text-text-primary hover:bg-surfaceMuted"
                    loading={isStartingDayId === day.id}
                    onClick={() => handleStartWorkout(day.id)}
                  >
                    Start
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      {completionPopupElement}
    </>
  );
}

export default WorkoutPage;
