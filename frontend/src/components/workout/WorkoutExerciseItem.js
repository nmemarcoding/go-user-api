import Card from '../ui/Card';
import { formatNumber, formatWeight } from '../../utils/formatters';

function WorkoutExerciseItem({ exercise, index }) {
  const exerciseName =
    exercise?.exercise_name_snapshot || exercise?.exercise?.name || `Exercise ${formatNumber(index + 1, 0)}`;
  const exerciseNotes = exercise?.notes?.trim();
  const sets = exercise?.sets || [];
  const completedSets = sets.filter((set) => set.is_completed).length;
  const totalSets = sets.length;

  return (
    <Card className="border border-border bg-surfaceMuted/40" contentClassName="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
              Set {formatNumber(index + 1, 0)}
            </span>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-text-secondary">
              {completedSets}/{totalSets} completed
            </span>
          </div>
          <div>
            <p className="font-display text-lg font-semibold tracking-tight text-text-primary">{exerciseName}</p>
            {exercise?.exercise?.body_part?.name ? (
              <p className="mt-1 text-sm text-text-secondary">{exercise.exercise.body_part.name}</p>
            ) : null}
          </div>
        </div>
        <div className="rounded-2xl bg-surface px-4 py-3 text-right shadow-insetSoft">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">Status</p>
          <p className="mt-1 text-sm font-semibold text-text-primary">
            {completedSets === totalSets && totalSets > 0 ? 'Completed' : 'In progress'}
          </p>
        </div>
      </div>

      {exerciseNotes ? (
        <p className="rounded-2xl bg-surface px-4 py-3 text-sm leading-6 text-text-secondary shadow-insetSoft">
          {exerciseNotes}
        </p>
      ) : null}

      {totalSets > 0 ? (
        <div className="space-y-3">
          {sets.map((set) => {
            const targetRepLabel =
              set.target_reps_min !== null && set.target_reps_min !== undefined
                ? set.target_reps_max !== null && set.target_reps_max !== undefined
                  ? `${formatNumber(set.target_reps_min, 0)}-${formatNumber(set.target_reps_max, 0)} reps`
                  : `${formatNumber(set.target_reps_min, 0)} reps`
                : 'Reps n/a';
            const targetWeightLabel = set.target_weight_value
              ? formatWeight(set.target_weight_value, set.target_weight_unit)
              : 'Bodyweight / open';
            const actualRepLabel =
              set.actual_reps !== null && set.actual_reps !== undefined
                ? `${formatNumber(set.actual_reps, 0)} reps`
                : 'Pending';
            const actualWeightLabel = set.actual_weight_value
              ? formatWeight(set.actual_weight_value, set.actual_weight_unit || set.target_weight_unit)
              : 'Pending';

            return (
              <div
                key={set.id}
                className="rounded-2xl border border-border bg-surface px-4 py-4 shadow-insetSoft"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                      {formatNumber(set.set_number, 0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary">{targetRepLabel}</p>
                      <p className="mt-1 text-xs text-text-muted">Target weight {targetWeightLabel}</p>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-full bg-surfaceMuted px-3 py-1 text-xs font-semibold text-text-secondary">
                    {set.is_completed ? 'Done' : 'Pending'}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-surfaceMuted px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                      Actual reps
                    </p>
                    <p className="mt-2 font-semibold text-text-primary">{actualRepLabel}</p>
                  </div>
                  <div className="rounded-2xl bg-surfaceMuted px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                      Actual weight
                    </p>
                    <p className="mt-2 font-semibold text-text-primary">{actualWeightLabel}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-5 text-sm text-text-secondary">
          No sets are attached to this exercise yet.
        </div>
      )}
    </Card>
  );
}

export default WorkoutExerciseItem;
