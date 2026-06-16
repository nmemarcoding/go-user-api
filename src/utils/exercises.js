const EXERCISE_SLUG_PATTERN = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

export const slugifyExerciseName = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const isValidExerciseSlug = (value = '') => EXERCISE_SLUG_PATTERN.test(String(value).trim());

export const toNullableNumber = (value) => {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export const normalizeExercisePayload = (values) => ({
  name: String(values.name || '').trim(),
  slug: String(values.slug || '').trim().toLowerCase(),
  description: String(values.description || '').trim(),
  instructions: String(values.instructions || '').trim(),
  primary_muscle_group_id: Number(values.primary_muscle_group_id),
  equipment_type_id:
    values.equipment_type_id === '' || values.equipment_type_id == null
      ? null
      : Number(values.equipment_type_id),
  difficulty_level_id:
    values.difficulty_level_id === '' || values.difficulty_level_id == null
      ? null
      : Number(values.difficulty_level_id),
  is_active: Boolean(values.is_active),
});

export const getExerciseFormErrors = (values, { existingSlugs = [] } = {}) => {
  const errors = {};
  const name = String(values.name || '').trim();
  const slug = String(values.slug || '').trim();
  const description = String(values.description || '').trim();
  const instructions = String(values.instructions || '').trim();
  const primaryMuscleGroupId = Number(values.primary_muscle_group_id);
  const equipmentTypeId = values.equipment_type_id === '' || values.equipment_type_id == null
    ? null
    : Number(values.equipment_type_id);
  const difficultyLevelId = values.difficulty_level_id === '' || values.difficulty_level_id == null
    ? null
    : Number(values.difficulty_level_id);

  if (!name) {
    errors.name = 'Exercise name is required.';
  } else if (name.length > 255) {
    errors.name = 'Exercise name must be 255 characters or fewer.';
  }

  if (!slug) {
    errors.slug = 'Slug is required.';
  } else if (slug.length > 255) {
    errors.slug = 'Slug must be 255 characters or fewer.';
  } else if (!isValidExerciseSlug(slug)) {
    errors.slug = 'Use lowercase letters, numbers, hyphens, or underscores only.';
  } else if (existingSlugs.includes(slug.toLowerCase())) {
    errors.slug = 'That slug is already in use.';
  }

  if (!primaryMuscleGroupId || Number.isNaN(primaryMuscleGroupId)) {
    errors.primary_muscle_group_id = 'Primary muscle group is required.';
  }

  if (description.length > 2000) {
    errors.description = 'Description must be 2000 characters or fewer.';
  }

  if (instructions.length > 2000) {
    errors.instructions = 'Instructions must be 2000 characters or fewer.';
  }

  if (equipmentTypeId != null && (!Number.isFinite(equipmentTypeId) || equipmentTypeId <= 0)) {
    errors.equipment_type_id = 'Equipment type must be a valid selection.';
  }

  if (difficultyLevelId != null && (!Number.isFinite(difficultyLevelId) || difficultyLevelId <= 0)) {
    errors.difficulty_level_id = 'Difficulty level must be a valid selection.';
  }

  return errors;
};
