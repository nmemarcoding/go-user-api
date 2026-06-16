import {
  getAdminUserDetail,
  getAdminUsers,
  getAdminUserDashboard,
  updateAdminUserStatus,
} from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiError';
import { normalizeAdminUser } from '../../utils/admin';
import { DEFAULT_USERS_FILTERS, DEFAULT_USERS_LIMIT, DEFAULT_USERS_PAGE } from './constants';

const updateUserList = (users, userId, updater) =>
  users.map((user) => (user.id === Number(userId) ? updater(user) : user));

export const createUsersSlice = (set, get) => ({
  users: [],
  selectedUser: null,
  usersLoading: false,
  usersError: null,
  usersPagination: {
    currentPage: DEFAULT_USERS_PAGE,
    totalPages: 1,
    totalRecords: 0,
    perPage: DEFAULT_USERS_LIMIT,
  },
  usersFilters: DEFAULT_USERS_FILTERS,
  selectedUserDashboard: null,
  selectedUserDashboardLoading: false,
  selectedUserDashboardError: null,

  fetchAdminUsers: async (page = DEFAULT_USERS_PAGE, filters = get().usersFilters, limit = DEFAULT_USERS_LIMIT) => {
    set({ usersLoading: true, usersError: null });
    try {
      const result = (await getAdminUsers(page, limit, filters)) || {};
      set({
        users: result.users || [],
        usersPagination: result.pagination || {
          currentPage: page,
          totalPages: 1,
          totalRecords: 0,
          perPage: limit,
        },
        usersLoading: false,
        usersError: null,
      });
      return result;
    } catch (error) {
      set({
        usersLoading: false,
        usersError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchAdminUserDetail: async (userId) => {
    set({ usersLoading: true, usersError: null });
    try {
      const user = normalizeAdminUser(await getAdminUserDetail(userId));
      set({ selectedUser: user, usersLoading: false, usersError: null });
      return user;
    } catch (error) {
      set({
        usersLoading: false,
        usersError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchAdminUserDashboard: async (userId) => {
    set({ selectedUserDashboardLoading: true, selectedUserDashboardError: null });
    try {
      const dashboard = await getAdminUserDashboard(userId);
      set({
        selectedUserDashboard: dashboard,
        selectedUserDashboardLoading: false,
        selectedUserDashboardError: null,
      });
      return dashboard;
    } catch (error) {
      set({
        selectedUserDashboardLoading: false,
        selectedUserDashboardError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateUserStatus: async (userId, newStatus, reason = '') => {
    const previousUsers = get().users;
    const previousSelectedUser = get().selectedUser;
    const normalizedStatus = String(newStatus || '').trim().toLowerCase();

    const applyStatus = (user) => ({
      ...user,
      status: normalizedStatus,
      is_active: normalizedStatus === 'active',
    });

    set({
      users: updateUserList(previousUsers, userId, applyStatus),
      selectedUser: previousSelectedUser?.id === Number(userId) ? applyStatus(previousSelectedUser) : previousSelectedUser,
    });

    try {
      const response = await updateAdminUserStatus(userId, normalizedStatus, reason);
      const updatedUser = normalizeAdminUser(response.user);

      set({
        users: updateUserList(get().users, userId, () => updatedUser),
        selectedUser: get().selectedUser?.id === Number(userId) ? updatedUser : get().selectedUser,
        usersError: null,
      });

      return response;
    } catch (error) {
      set({
        users: previousUsers,
        selectedUser: previousSelectedUser,
        usersError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  setUsersFilter: async (filterKey, filterValue) => {
    const nextFilters = {
      ...get().usersFilters,
      [filterKey]: filterValue,
    };

    set({ usersFilters: nextFilters });
    return get().fetchAdminUsers(DEFAULT_USERS_PAGE, nextFilters);
  },

  clearUsersError: () => set({ usersError: null }),

  clearSelectedUser: () => set({ selectedUser: null }),
});
