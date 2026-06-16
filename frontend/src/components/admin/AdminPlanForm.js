import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../forms/Input';
import Textarea from '../forms/Textarea';
import Select from '../forms/Select';
import AdminPlanCategorySelect from './AdminPlanCategorySelect';
import AdminPlanDifficultyLevelSelect from './AdminPlanDifficultyLevelSelect';

function AdminPlanForm({
  mode = 'create',
  values,
  errors = {},
  onChange,
  onSubmit,
  onCancel,
  onDelete,
  isSubmitting = false,
  loading = false,
  mediaSection = null,
}) {
  const submitLabel = mode === 'edit' ? 'Update Plan' : 'Create Plan';

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <Card
        title="Plan details"
        subtitle="Keep the plan identity clear. The builder handles the day and exercise structure."
        contentClassName="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="plan-name"
            label="Name"
            required
            value={values.name}
            onChange={(event) => onChange('name', event.target.value)}
            error={errors.name}
            helperText="Required. Use the full plan name."
            disabled={loading}
          />
          <Input
            id="plan-slug"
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
          <AdminPlanCategorySelect
            value={values.category_id}
            onChange={(event) => onChange('category_id', event.target.value)}
            error={errors.category_id}
            disabled={loading}
          />
          <Input
            id="plan-days-per-week"
            label="Days Per Week"
            type="number"
            min="1"
            max="7"
            step="1"
            value={values.days_per_week}
            onChange={(event) => onChange('days_per_week', event.target.value)}
            error={errors.days_per_week}
            helperText="Required. Pick between 1 and 7 days."
            disabled={loading}
          />
          <AdminPlanDifficultyLevelSelect
            value={values.difficulty_level_id}
            onChange={(event) => onChange('difficulty_level_id', event.target.value)}
            error={errors.difficulty_level_id}
            disabled={loading}
          />
        </div>

        <Textarea
          id="plan-description"
          label="Description"
          rows={5}
          value={values.description}
          onChange={(event) => onChange('description', event.target.value)}
          error={errors.description}
          helperText="Optional. Keep this under 2000 characters."
          disabled={loading}
        />

        <Select
          id="plan-status"
          label="Status"
          value={values.is_active ? 'true' : 'false'}
          onChange={(event) => onChange('is_active', event.target.value === 'true')}
          helperText="Inactive plans stay hidden from normal browsing until you publish them."
          disabled={loading}
        >
          <option value="false">Inactive</option>
          <option value="true">Active</option>
        </Select>
      </Card>

      {mediaSection ? mediaSection : null}

      <div className="flex flex-col gap-3 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-text-secondary">
          {mode === 'edit'
            ? 'Changes save immediately when you update the plan.'
            : 'Create the plan first, then build days, exercises, and sets.'}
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

export default AdminPlanForm;
