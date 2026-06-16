import { memo } from 'react';
import { formatDuration, formatNumber, formatWeight } from '../../utils/formatters';

// Celebratory summary shown after a workout is completed. Purely presentational —
// it renders the snapshot captured at completion time and calls `onClose` when
// dismissed. Returns null when there is no popup to show.
function CompletionPopup({ popup, onClose }) {
  if (!popup) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-text-primary/60 px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-brand-500 bg-surface px-6 py-7 shadow-card">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-brand-400">Workout complete</p>
        <h3 className="mt-3 text-3xl font-black text-text-primary">Great job!</h3>
        <p className="mt-2 text-sm text-text-secondary">
          You finished {popup.planName} and kept your momentum today.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-background px-4 py-3">
            <p className="font-black text-text-muted">Time</p>
            <p className="mt-1 text-xl font-black text-text-primary">{formatDuration(popup.durationSeconds)}</p>
          </div>
          <div className="rounded-2xl bg-background px-4 py-3">
            <p className="font-black text-text-muted">Volume</p>
            <p className="mt-1 text-xl font-black text-text-primary">{formatWeight(popup.totalVolume, 'lb', 0)}</p>
          </div>
          <div className="rounded-2xl bg-background px-4 py-3">
            <p className="font-black text-text-muted">Reps</p>
            <p className="mt-1 text-xl font-black text-text-primary">{formatNumber(popup.totalReps, 0)}</p>
          </div>
          <div className="rounded-2xl bg-background px-4 py-3">
            <p className="font-black text-text-muted">Progress</p>
            <p className="mt-1 text-xl font-black text-text-primary">
              {popup.completedExercises}/{popup.totalExercises} ex
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-sm font-semibold text-brand-400">
          {popup.completedSets}/{popup.totalSets} sets done. Consistency wins.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-brand-400 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-navy"
        >
          Awesome
        </button>
      </div>
    </div>
  );
}

export default memo(CompletionPopup);
