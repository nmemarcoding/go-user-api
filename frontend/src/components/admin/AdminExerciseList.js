import Button from '../ui/Button';
import RemoteImage from '../ui/RemoteImage';
import AdminTable from './AdminTable';
import AdminStatusBadge from './AdminStatusBadge';
import { classNames } from '../../utils/classNames';

function ExerciseThumbnail({ exercise }) {
  if (exercise?.thumbnail?.url) {
    return (
      <div className="h-14 w-14 overflow-hidden rounded-2xl bg-background shadow-insetSoft">
        <RemoteImage src={exercise.thumbnail.url} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-background text-xs font-black uppercase tracking-[0.24em] text-brand-500">
      {String(exercise?.primary_muscle_group?.code || 'EX').slice(0, 3)}
    </div>
  );
}

function MetaLine({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-text-muted">{label}</span>
      <span className="font-medium text-text-primary">{value || 'Any'}</span>
    </div>
  );
}

function AdminExerciseList({
  exercises = [],
  loading = false,
  onEdit,
  onDelete,
  muscleGroups = [],
  equipmentTypes = [],
  difficultyLevels = [],
}) {
  const equipmentLookup = new Map(equipmentTypes.map((item) => [String(item.id), item.name]));
  const difficultyLookup = new Map(difficultyLevels.map((item) => [String(item.id), item.name]));

  const columns = [
    { key: 'name', label: 'Exercise' },
    { key: 'muscle', label: 'Muscle Group' },
    { key: 'equipment', label: 'Equipment' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions', className: 'text-right' },
  ];

  return (
    <div className="space-y-4">
      <div className="md:hidden">
        <div className="space-y-3">
          {exercises.map((exercise) => (
            <article key={exercise.id} className="surface-card p-4 shadow-card">
              <div className="flex items-start gap-4">
                <ExerciseThumbnail exercise={exercise} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-text-primary">{exercise.name}</h3>
                      <p className="mt-1 truncate text-sm text-text-secondary">{exercise.slug}</p>
                    </div>
                    <AdminStatusBadge status={exercise.is_active ? 'healthy' : 'warning'}>
                      {exercise.is_active ? 'Active' : 'Inactive'}
                    </AdminStatusBadge>
                  </div>

                  <div className="mt-4 grid gap-2 rounded-2xl bg-background px-4 py-4">
                    <MetaLine label="Muscle group" value={exercise.primary_muscle_group?.name} />
                    <MetaLine
                      label="Equipment"
                      value={
                        equipmentLookup.get(String(exercise.equipment_type_id)) ||
                        exercise.equipment_type?.name ||
                        exercise.equipment_type_name
                      }
                    />
                    <MetaLine
                      label="Difficulty"
                      value={
                        difficultyLookup.get(String(exercise.difficulty_level_id)) ||
                        exercise.difficulty_level?.name ||
                        exercise.difficulty_level_name
                      }
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button variant="secondary" fullWidth onClick={() => onEdit?.(exercise)}>
                      Edit
                    </Button>
                    <Button variant="danger" fullWidth onClick={() => onDelete?.(exercise)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="hidden md:block">
        <AdminTable
          loading={loading}
          columns={columns}
          emptyState={null}
        >
          {exercises.map((exercise) => (
            <tr key={exercise.id} className={classNames('hover:bg-surfaceMuted/50 transition')}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <ExerciseThumbnail exercise={exercise} />
                  <div className="min-w-0">
                    <p className="font-semibold text-text-primary">{exercise.name}</p>
                    <p className="mt-1 text-sm text-text-muted">{exercise.slug}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-text-secondary">{exercise.primary_muscle_group?.name || 'Any'}</td>
              <td className="px-4 py-4 text-sm text-text-secondary">
                {equipmentLookup.get(String(exercise.equipment_type_id)) ||
                  exercise.equipment_type?.name ||
                  exercise.equipment_type_name ||
                  'Any'}
              </td>
              <td className="px-4 py-4 text-sm text-text-secondary">
                {difficultyLookup.get(String(exercise.difficulty_level_id)) ||
                  exercise.difficulty_level?.name ||
                  exercise.difficulty_level_name ||
                  'Any'}
              </td>
              <td className="px-4 py-4">
                <AdminStatusBadge status={exercise.is_active ? 'healthy' : 'warning'}>
                  {exercise.is_active ? 'Active' : 'Inactive'}
                </AdminStatusBadge>
              </td>
              <td className="px-4 py-4 text-right">
                <div className="inline-flex gap-2">
                  <Button variant="secondary" onClick={() => onEdit?.(exercise)}>
                    Edit
                  </Button>
                  <Button variant="danger" onClick={() => onDelete?.(exercise)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </div>
    </div>
  );
}

export default AdminExerciseList;
