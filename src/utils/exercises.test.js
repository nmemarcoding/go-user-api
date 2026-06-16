import {
  getExerciseFormErrors,
  isValidExerciseSlug,
  normalizeExercisePayload,
  slugifyExerciseName,
  toNullableNumber,
} from './exercises';

describe('exercise utils', () => {
  it('slugifyExerciseName produces a clean slug', () => {
    expect(slugifyExerciseName("Bench Press (Barbell)'s")).toBe('bench-press-barbells');
    expect(slugifyExerciseName('  Multiple   Spaces  ')).toBe('multiple-spaces');
  });

  it('isValidExerciseSlug validates slug format', () => {
    expect(isValidExerciseSlug('bench-press')).toBe(true);
    expect(isValidExerciseSlug('Bench Press')).toBe(false);
  });

  it('toNullableNumber returns numbers or null', () => {
    expect(toNullableNumber('5')).toBe(5);
    expect(toNullableNumber('')).toBeNull();
    expect(toNullableNumber('abc')).toBeNull();
    expect(toNullableNumber(null)).toBeNull();
  });

  it('normalizeExercisePayload trims and coerces fields', () => {
    const payload = normalizeExercisePayload({
      name: ' Squat ',
      slug: ' SQUAT ',
      primary_muscle_group_id: '3',
      equipment_type_id: '',
      difficulty_level_id: '2',
      is_active: 1,
    });
    expect(payload).toMatchObject({ name: 'Squat', slug: 'squat', primary_muscle_group_id: 3, equipment_type_id: null, difficulty_level_id: 2, is_active: true });
  });

  it('getExerciseFormErrors returns no errors for a valid form', () => {
    expect(
      getExerciseFormErrors({ name: 'Squat', slug: 'squat', primary_muscle_group_id: '1' })
    ).toEqual({});
  });

  it('getExerciseFormErrors flags every invalid field', () => {
    const errors = getExerciseFormErrors(
      { name: '', slug: 'Bad Slug', primary_muscle_group_id: '', description: 'x'.repeat(2001), instructions: 'y'.repeat(2001), equipment_type_id: '-1', difficulty_level_id: '-1' },
      { existingSlugs: [] }
    );
    expect(errors.name).toBeTruthy();
    expect(errors.slug).toBeTruthy();
    expect(errors.primary_muscle_group_id).toBeTruthy();
    expect(errors.description).toBeTruthy();
    expect(errors.instructions).toBeTruthy();
    expect(errors.equipment_type_id).toBeTruthy();
    expect(errors.difficulty_level_id).toBeTruthy();
  });

  it('getExerciseFormErrors flags too-long name and duplicate slug', () => {
    const longName = getExerciseFormErrors({ name: 'a'.repeat(256), slug: 'squat', primary_muscle_group_id: '1' });
    expect(longName.name).toMatch(/255/);
    const dup = getExerciseFormErrors({ name: 'Squat', slug: 'squat', primary_muscle_group_id: '1' }, { existingSlugs: ['squat'] });
    expect(dup.slug).toMatch(/already in use/);
  });
});
