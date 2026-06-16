import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../forms/Input';
import Textarea from '../forms/Textarea';
import Select from '../forms/Select';
import AdminMuscleGroupSelect from './AdminMuscleGroupSelect';
import AdminEquipmentTypeSelect from './AdminEquipmentTypeSelect';
import AdminDifficultyLevelSelect from './AdminDifficultyLevelSelect';

function AdminExerciseForm({
  mode = 'create',
  values,
  errors = {},
  onChange,
  onSubmit,
  onCancel,
  onDelete,
  isSubmitting = false,
  mediaSection = null,
  loading = false,
}) {
  const submitLabel = mode === 'edit' ? 'Update Exercise' : 'Create Exercise';

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <Card title="Exercise details" subtitle="Keep the exercise description short and clear." contentClassName="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="exercise-name"
            label="Name"
            required
            value={values.name}
            onChange={(event) => onChange('name', event.target.value)}
            error={errors.name}
            helperText="Required. Use the full exercise name."
            disabled={loading}
          />
          <Input
            id="exercise-slug"
            label="Slug"
            required
            value={values.slug}
            onChange={(event) => onChange('slug', event.target.value)}
            error={errors.slug}
            helperText="Lowercase letters, numbers, hyphens, and underscores only."
            disabled={loading}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <AdminMuscleGroupSelect
            value={values.primary_muscle_group_id}
            onChange={(event) => onChange('primary_muscle_group_id', event.target.value)}
            error={errors.primary_muscle_group_id}
            disabled={loading}
          />
          <AdminEquipmentTypeSelect
            value={values.equipment_type_id}
            onChange={(event) => onChange('equipment_type_id', event.target.value)}
            error={errors.equipment_type_id}
            disabled={loading}
          />
          <AdminDifficultyLevelSelect
            value={values.difficulty_level_id}
            onChange={(event) => onChange('difficulty_level_id', event.target.value)}
            error={errors.difficulty_level_id}
            disabled={loading}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Textarea
            id="exercise-description"
            label="Description"
            rows={5}
            value={values.description}
            onChange={(event) => onChange('description', event.target.value)}
            error={errors.description}
            helperText="Optional. Keep this under 2000 characters."
            disabled={loading}
          />
          <Textarea
            id="exercise-instructions"
            label="Instructions"
            rows={5}
            value={values.instructions}
            onChange={(event) => onChange('instructions', event.target.value)}
            error={errors.instructions}
            helperText="Optional. Add coaching cues or setup notes."
            disabled={loading}
          />
        </div>

        <Select
          id="exercise-status"
          label="Status"
          helperText="Inactive exercises stay hidden from normal browsing."
          value={String(Boolean(values.is_active))}
          onChange={(event) => onChange('is_active', event.target.value === 'true')}
          disabled={loading}
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
      </Card>

      {mediaSection ? mediaSection : null}

      <div className="flex flex-col gap-3 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-text-secondary">
          {mode === 'edit'
            ? 'Update the exercise when you are ready. Changes will be saved immediately.'
            : 'Create the exercise first, then add media and refine it as needed.'}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {mode === 'edit' && onDelete ? (
            <Button variant="danger" onClick={onDelete} disabled={isSubmitting}>
              Delete
            </Button>
          ) : null}
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default AdminExerciseForm;
