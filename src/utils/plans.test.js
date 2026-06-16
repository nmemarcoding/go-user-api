import {
  formatPlanExerciseSummary,
  formatPlanSetSummary,
  getPlanFormErrors,
  normalizePlanPayload,
  slugifyPlanName,
  toPlanFormValues,
} from './plans';

describe('plan utils', () => {
  it('slugifyPlanName cleans the name', () => {
    expect(slugifyPlanName('Push / Pull Split!')).toBe('push-pull-split');
  });

  it('toPlanFormValues maps a plan to form strings with defaults', () => {
    expect(toPlanFormValues(null)).toMatchObject({ name: '', days_per_week: '3', is_active: false });
    expect(toPlanFormValues({ name: 'P', category_id: 2, days_per_week: 4, is_active: true })).toMatchObject({
      name: 'P',
      category_id: '2',
      days_per_week: '4',
      is_active: true,
    });
  });

  it('normalizePlanPayload coerces fields', () => {
    expect(normalizePlanPayload({ name: ' P ', slug: 'p', category_id: '2', days_per_week: '4', difficulty_level_id: '', is_active: true })).toMatchObject({
      name: 'P',
      category_id: 2,
      days_per_week: 4,
      difficulty_level_id: null,
      is_active: true,
    });
  });

  it('getPlanFormErrors returns no errors for a valid plan', () => {
    expect(getPlanFormErrors({ name: 'P', slug: 'p', category_id: '2', days_per_week: '4' })).toEqual({});
  });

  it('getPlanFormErrors flags invalid fields', () => {
    const errors = getPlanFormErrors({ name: '', slug: 'Bad Slug', category_id: '', days_per_week: '9', description: 'x'.repeat(2001) });
    expect(errors.name).toBeTruthy();
    expect(errors.slug).toBeTruthy();
    expect(errors.category_id).toBeTruthy();
    expect(errors.days_per_week).toMatch(/between 1 and 7/);
    expect(errors.description).toBeTruthy();
  });

  it('getPlanFormErrors flags a duplicate slug only when creating', () => {
    expect(getPlanFormErrors({ name: 'P', slug: 'p', category_id: '1', days_per_week: '3' }, { existingSlugs: ['p'] }).slug).toMatch(/already in use/);
    expect(getPlanFormErrors({ name: 'P', slug: 'p', category_id: '1', days_per_week: '3' }, { existingSlugs: ['p'], isEditMode: true }).slug).toBeUndefined();
  });

  it('formatPlanSetSummary formats rep/weight/rest ranges', () => {
    expect(formatPlanSetSummary({ target_reps_min: 8, target_reps_max: 10, target_weight_value: 50, target_weight_unit: 'kg', rest_seconds: 60 })).toBe('8-10 reps · 50 kg · 60s rest');
    expect(formatPlanSetSummary({})).toBe('Open reps · Open weight · Open rest');
  });

  it('formatPlanExerciseSummary summarizes the configured sets', () => {
    expect(formatPlanExerciseSummary({})).toBe('No sets configured');
    expect(formatPlanExerciseSummary({ target_set_summary: { set_count: 3, target_reps_min: 8 } })).toMatch(/^3 sets · 8 reps/);
  });
});
