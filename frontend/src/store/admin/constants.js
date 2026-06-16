// Shared defaults for the admin store slices.
// Kept in one place so paging/limit/filter defaults stay consistent across domains.

export const DEFAULT_USERS_PAGE = 1;
export const DEFAULT_USERS_LIMIT = 20;
export const DEFAULT_AUDIT_LOGS_LIMIT = 50;
export const DEFAULT_EXERCISES_LIMIT = 20;
export const DEFAULT_PLANS_LIMIT = 100;

export const DEFAULT_USERS_FILTERS = {
  status: null,
  search: '',
};

export const DEFAULT_EXERCISES_FILTERS = {
  search: '',
  muscleGroup: '',
  equipmentType: '',
  difficulty: '',
  active: 'all',
};

export const DEFAULT_AUDIT_LOGS_FILTERS = {
  action: null,
  userId: null,
  entityType: null,
  dateFrom: null,
  dateTo: null,
};

export const DEFAULT_PLANS_FILTERS = {
  search: '',
  category: '',
  difficulty: '',
  active: 'all',
  daysPerWeek: '',
};
