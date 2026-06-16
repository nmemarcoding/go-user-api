import { create } from 'zustand';
import { createAuditLogsSlice } from './admin/auditLogsSlice';
import { createBroadcastSlice } from './admin/broadcastSlice';
import { createExercisesSlice } from './admin/exercisesSlice';
import { createPlansSlice } from './admin/plansSlice';
import { createSettingsSlice } from './admin/settingsSlice';
import { createUsersSlice } from './admin/usersSlice';

// The admin store is composed from one slice per domain (users, exercises,
// plans, audit logs, settings, broadcast). Each slice is a `(set, get) => ({…})`
// creator, and they are spread together below so the public store shape and API
// stay flat and identical to a single monolithic store.
const useAdminStore = create((set, get) => ({
  ...createUsersSlice(set, get),
  ...createExercisesSlice(set, get),
  ...createPlansSlice(set, get),
  ...createAuditLogsSlice(set, get),
  ...createSettingsSlice(set, get),
  ...createBroadcastSlice(set, get),

  // Shared admin-level state and cross-domain helpers.
  adminLoading: false,
  adminError: null,

  clearAdminError: () =>
    set({
      usersError: null,
      auditLogsError: null,
      settingsError: null,
      broadcastError: null,
      adminError: null,
    }),

  setAdminLoading: (loading) => set({ adminLoading: Boolean(loading) }),
}));

export default useAdminStore;
