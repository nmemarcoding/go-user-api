import { getAdminAuditLogs } from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiError';
import { DEFAULT_AUDIT_LOGS_FILTERS, DEFAULT_AUDIT_LOGS_LIMIT, DEFAULT_USERS_PAGE } from './constants';

export const createAuditLogsSlice = (set, get) => ({
  auditLogs: [],
  auditLogsLoading: false,
  auditLogsError: null,
  auditLogsPagination: {
    currentPage: DEFAULT_USERS_PAGE,
    totalPages: 1,
    totalRecords: 0,
    perPage: DEFAULT_AUDIT_LOGS_LIMIT,
  },
  auditLogsFilters: DEFAULT_AUDIT_LOGS_FILTERS,

  fetchAdminAuditLogs: async (page = DEFAULT_USERS_PAGE, filters = get().auditLogsFilters, limit = DEFAULT_AUDIT_LOGS_LIMIT) => {
    set({ auditLogsLoading: true, auditLogsError: null });
    try {
      const result = (await getAdminAuditLogs(page, limit, filters)) || {};
      set({
        auditLogs: result.logs || [],
        auditLogsPagination: result.pagination || {
          currentPage: page,
          totalPages: 1,
          totalRecords: 0,
          perPage: limit,
        },
        auditLogsLoading: false,
        auditLogsError: null,
      });
      return result;
    } catch (error) {
      set({
        auditLogsLoading: false,
        auditLogsError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  setAuditLogsFilter: async (filterKey, filterValue) => {
    const nextFilters = {
      ...get().auditLogsFilters,
      [filterKey]: filterValue,
    };

    set({ auditLogsFilters: nextFilters });
    return get().fetchAdminAuditLogs(DEFAULT_USERS_PAGE, nextFilters);
  },

  clearAuditLogsError: () => set({ auditLogsError: null }),
});
