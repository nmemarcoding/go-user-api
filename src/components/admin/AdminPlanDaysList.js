import Button from '../ui/Button';
import { classNames } from '../../utils/classNames';

function AdminPlanDaysList({
  days = [],
  selectedDayId = null,
  onSelectDay,
  onEditDay,
  loading = false,
}) {
  return (
    <aside className="surface-card flex h-full flex-col overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Plan days</p>
            <h3 className="mt-1 font-display text-lg font-semibold text-text-primary">Structure</h3>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 p-4">
        {loading ? (
          <div className="rounded-2xl bg-background px-4 py-5 text-sm text-text-secondary">
            Loading plan days...
          </div>
        ) : null}

        {!loading && days.length === 0 ? (
          <div className="rounded-2xl bg-background px-4 py-5 text-sm text-text-secondary">
            No days yet. Add the first training day to start building the plan.
          </div>
        ) : null}

        {days.map((day) => (
          <article
            key={day.id}
            className={classNames(
              'rounded-2xl border px-4 py-4 transition',
              selectedDayId === day.id
                ? 'border-brand-400 bg-brand-50'
                : 'border-border bg-background hover:bg-surfaceMuted'
            )}
          >
            <button
              type="button"
              onClick={() => onSelectDay?.(day.id)}
              className="w-full text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Day {day.day_number}: {day.title || 'Untitled day'}
                  </p>
                  {day.description ? <p className="mt-1 text-sm text-text-secondary">{day.description}</p> : null}
                </div>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-text-muted">
                  #{day.day_number}
                </span>
              </div>
            </button>

            <div className="mt-4 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
              <span>{day.exercises_count || 0} exercises</span>
              <Button
                variant="secondary"
                className="px-3 py-2 text-xs"
                onClick={() => onEditDay?.(day)}
              >
                Edit
              </Button>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}

export default AdminPlanDaysList;
