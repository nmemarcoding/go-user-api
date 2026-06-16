export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const slugifyPlanName = (name = '') =>
  String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');

export const toPlanFormValues = (plan = null) => ({
  name: plan?.name || '',
  slug: plan?.slug || '',
  category_id: plan?.category_id ? String(plan.category_id) : '',
  days_per_week: plan?.days_per_week ? String(plan.days_per_week) : '3',
  difficulty_level_id: plan?.difficulty_level_id ? String(plan.difficulty_level_id) : '',
  description: plan?.description || '',
  is_active: Boolean(plan?.is_active ?? false),
});

export const normalizePlanPayload = (values) => ({
  name: String(values?.name || '').trim(),
  slug: String(values?.slug || '').trim(),
  category_id: Number(values?.category_id || 0),
  days_per_week: Number(values?.days_per_week || 0),
  difficulty_level_id: values?.difficulty_level_id ? Number(values.difficulty_level_id) : null,
  description: String(values?.description || '').trim(),
  is_active: Boolean(values?.is_active),
});

export const getPlanFormErrors = (values, { existingSlugs = [], isEditMode = false } = {}) => {
  const errors = {};
  const name = String(values?.name || '').trim();
  const slug = String(values?.slug || '').trim().toLowerCase();
  const categoryId = Number(values?.category_id || 0);
  const daysPerWeek = Number(values?.days_per_week || 0);
  const description = String(values?.description || '');

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length > 255) {
    errors.name = 'Name must be 255 characters or fewer.';
  }

  if (!slug) {
    errors.slug = 'Slug is required.';
  } else if (!/^[a-z0-9_-]+$/.test(slug)) {
    errors.slug = 'Slug can only include letters, numbers, hyphens, and underscores.';
  } else if (slug.length > 255) {
    errors.slug = 'Slug must be 255 characters or fewer.';
  } else if (!isEditMode && existingSlugs.includes(slug)) {
    errors.slug = 'This slug is already in use.';
  }

  if (!categoryId) {
    errors.category_id = 'Category is required.';
  }

  if (!daysPerWeek || Number.isNaN(daysPerWeek)) {
    errors.days_per_week = 'Days per week is required.';
  } else if (daysPerWeek < 1 || daysPerWeek > 7) {
    errors.days_per_week = 'Days per week must be between 1 and 7.';
  }

  if (description.length > 2000) {
    errors.description = 'Description must be 2000 characters or fewer.';
  }

  return errors;
};

export const formatPlanSetSummary = (set) => {
  const repsMin = set?.target_reps_min;
  const repsMax = set?.target_reps_max;
  const weightValue = set?.target_weight_value;
  const weightUnit = set?.target_weight_unit;
  const restSeconds = set?.rest_seconds;

  const reps = repsMin && repsMax
    ? `${repsMin}-${repsMax} reps`
    : repsMin
      ? `${repsMin} reps`
      : repsMax
        ? `${repsMax} reps`
        : 'Open reps';
  const weight = weightValue != null
    ? `${weightValue} ${weightUnit || ''}`.trim()
    : 'Open weight';
  const rest = restSeconds ? `${restSeconds}s rest` : 'Open rest';

  return [reps, weight, rest].join(' · ');
};

export const formatPlanExerciseSummary = (exercise) => {
  const summary = exercise?.target_set_summary || {};
  const setCount = summary.set_count || exercise?.target_sets?.length || 0;
  if (!setCount) {
    return 'No sets configured';
  }

  return `${setCount} set${setCount === 1 ? '' : 's'} · ${formatPlanSetSummary({
    target_reps_min: summary.target_reps_min,
    target_reps_max: summary.target_reps_max,
    target_weight_value: summary.target_weight_value,
    target_weight_unit: summary.target_weight_unit,
    rest_seconds: summary.rest_seconds,
  })}`;
};
