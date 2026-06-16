import Button from '../ui/Button';
import Card from '../ui/Card';
import Loader from '../feedback/Loader';
import EmptyState from '../feedback/EmptyState';
import { formatPlanExerciseSummary, formatPlanSetSummary } from '../../utils/plans';

function AdminPlanExerciseSetConfigurator({
  exercise = null,
  sets = [],
  onAddSet,
  onEditSet,
  onDeleteSet,
  loading = false,
}) {
  if (!exercise) {
    return (
      <Card title="Exercise sets" subtitle="Pick an exercise to configure its sets.">
        <EmptyState
          title="No exercise selected"
          message="Choose an exercise from the day list to edit its sets."
        />
      </Card>
    );
  }

  if (loading && sets.length === 0) {
    return (
      <Card
        title={exercise.exercise?.name || exercise.name || 'Exercise sets'}
        subtitle={formatPlanExerciseSummary(exercise)}
      >
        <Loader label="Loading sets" />
      </Card>
    );
  }

  return (
    <Card
      title={exercise.exercise?.name || exercise.name || 'Exercise sets'}
      subtitle={formatPlanExerciseSummary(exercise)}
      action={
        <Button onClick={onAddSet}>
          Add Set
        </Button>
      }
      contentClassName="space-y-4"
    >
      {sets.length === 0 ? (
        <EmptyState
          title="No sets yet"
          message="Add the first set to start defining reps, weight, and rest."
          actionLabel="Add Set"
          onAction={onAddSet}
        />
      ) : (
        <div className="space-y-3">
          {sets.map((setItem) => (
            <div
              key={setItem.id}
              className="rounded-2xl border border-border bg-background px-4 py-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text-primary">
                    Set {setItem.set_number}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {formatPlanSetSummary(setItem)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => onEditSet?.(setItem)}>
                    Edit
                  </Button>
                  <Button variant="danger" onClick={() => onDeleteSet?.(setItem)}>
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default AdminPlanExerciseSetConfigurator;
