import { act } from '@testing-library/react';
import useAdminStore from '../adminStore';
import * as adminService from '../../services/adminService';

vi.mock('../../services/adminService');

const resetStore = () => {
  useAdminStore.setState({
    users: [],
    selectedUser: null,
    usersLoading: false,
    usersError: null,
    usersPagination: {
      currentPage: 1,
      totalPages: 1,
      totalRecords: 0,
      perPage: 20,
    },
    usersFilters: {
      status: null,
      search: '',
    },
    auditLogs: [],
    auditLogsLoading: false,
    auditLogsError: null,
    auditLogsPagination: {
      currentPage: 1,
      totalPages: 1,
      totalRecords: 0,
      perPage: 50,
    },
    auditLogsFilters: {
      action: null,
      userId: null,
      entityType: null,
      dateFrom: null,
      dateTo: null,
    },
    settings: [],
    settingsLoading: false,
    settingsError: null,
    settingsChanged: {},
    broadcastNotification: null,
    broadcastLoading: false,
    broadcastError: null,
    adminLoading: false,
    adminError: null,
  });
};

describe('adminStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('has the expected initial state', () => {
    const state = useAdminStore.getState();

    expect(state.users).toEqual([]);
    expect(state.selectedUser).toBeNull();
    expect(state.auditLogs).toEqual([]);
    expect(state.settings).toEqual([]);
    expect(state.broadcastNotification).toBeNull();
    expect(state.usersPagination).toMatchObject({
      currentPage: 1,
      totalPages: 1,
      totalRecords: 0,
      perPage: 20,
    });
  });

  it('fetches admin users and updates pagination', async () => {
    adminService.getAdminUsers.mockResolvedValueOnce({
      users: [{ id: 1, email: 'admin@yahoo.com', status: 'active' }],
      pagination: { currentPage: 2, totalPages: 4, totalRecords: 63, perPage: 20 },
    });

    await act(async () => {
      await useAdminStore.getState().fetchAdminUsers(2, { search: 'admin', status: 'active' }, 20);
    });

    expect(adminService.getAdminUsers).toHaveBeenCalledWith(2, 20, { search: 'admin', status: 'active' });
    expect(useAdminStore.getState().users).toHaveLength(1);
    expect(useAdminStore.getState().usersPagination).toMatchObject({
      currentPage: 2,
      totalPages: 4,
      totalRecords: 63,
      perPage: 20,
    });
    expect(useAdminStore.getState().usersLoading).toBe(false);
    expect(useAdminStore.getState().usersError).toBeNull();
  });

  it('stores a users error when fetchAdminUsers fails', async () => {
    adminService.getAdminUsers.mockRejectedValueOnce(new Error('boom'));

    await act(async () => {
      try {
        await useAdminStore.getState().fetchAdminUsers(1);
      } catch (error) {
        expect(error.message).toBe('boom');
      }
    });

    expect(useAdminStore.getState().usersLoading).toBe(false);
    expect(useAdminStore.getState().usersError).toBe('boom');
  });

  it('fetches admin user detail and normalizes the selected user', async () => {
    adminService.getAdminUserDetail.mockResolvedValueOnce({
      id: 4,
      email: 'admin@yahoo.com',
      is_active: true,
      created_at: '2026-04-26T00:00:00.000Z',
      total_workouts: 12,
      total_exercises: 84,
    });

    await act(async () => {
      await useAdminStore.getState().fetchAdminUserDetail(4);
    });

    expect(adminService.getAdminUserDetail).toHaveBeenCalledWith(4);
    expect(useAdminStore.getState().selectedUser).toMatchObject({
      id: 4,
      email: 'admin@yahoo.com',
      status: 'active',
      total_workouts: 12,
      total_exercises: 84,
    });
    expect(useAdminStore.getState().usersLoading).toBe(false);
    expect(useAdminStore.getState().usersError).toBeNull();
  });

  it('stores a users error when fetchAdminUserDetail fails', async () => {
    adminService.getAdminUserDetail.mockRejectedValueOnce(new Error('missing'));

    await act(async () => {
      try {
        await useAdminStore.getState().fetchAdminUserDetail(9);
      } catch (error) {
        expect(error.message).toBe('missing');
      }
    });

    expect(useAdminStore.getState().usersLoading).toBe(false);
    expect(useAdminStore.getState().usersError).toBe('missing');
  });

  it('optimistically updates a user status and keeps the server response', async () => {
    useAdminStore.setState({
      users: [{ id: 1, email: 'admin@yahoo.com', status: 'active', is_active: true }],
      selectedUser: { id: 1, email: 'admin@yahoo.com', status: 'active', is_active: true },
    });
    adminService.updateAdminUserStatus.mockResolvedValueOnce({
      success: true,
      user: { id: 1, email: 'admin@yahoo.com', is_active: false, status: 'inactive' },
    });

    await act(async () => {
      await useAdminStore.getState().updateUserStatus(1, 'inactive', 'policy');
    });

    expect(adminService.updateAdminUserStatus).toHaveBeenCalledWith(1, 'inactive', 'policy');
    expect(useAdminStore.getState().users[0]).toMatchObject({
      id: 1,
      status: 'inactive',
      is_active: false,
    });
    expect(useAdminStore.getState().selectedUser).toMatchObject({
      id: 1,
      status: 'inactive',
      is_active: false,
    });
    expect(useAdminStore.getState().usersError).toBeNull();
  });

  it('rolls back user status changes when the server update fails', async () => {
    useAdminStore.setState({
      users: [{ id: 1, email: 'admin@yahoo.com', status: 'active', is_active: true }],
      selectedUser: { id: 1, email: 'admin@yahoo.com', status: 'active', is_active: true },
    });
    adminService.updateAdminUserStatus.mockRejectedValueOnce(new Error('nope'));

    await act(async () => {
      try {
        await useAdminStore.getState().updateUserStatus(1, 'inactive');
      } catch (error) {
        expect(error.message).toBe('nope');
      }
    });

    expect(useAdminStore.getState().users[0]).toMatchObject({
      id: 1,
      status: 'active',
      is_active: true,
    });
    expect(useAdminStore.getState().selectedUser).toMatchObject({
      id: 1,
      status: 'active',
      is_active: true,
    });
    expect(useAdminStore.getState().usersError).toBe('nope');
  });

  it('updates the users filter and refetches page one', async () => {
    adminService.getAdminUsers.mockResolvedValueOnce({
      users: [],
      pagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 20 },
    });

    await act(async () => {
      await useAdminStore.getState().setUsersFilter('search', 'marz');
    });

    expect(useAdminStore.getState().usersFilters).toMatchObject({ search: 'marz', status: null });
    expect(adminService.getAdminUsers).toHaveBeenCalledWith(1, 20, { search: 'marz', status: null });
  });

  it('clears the users error and selected user state', () => {
    useAdminStore.setState({
      usersError: 'something broke',
      selectedUser: { id: 1 },
    });

    act(() => {
      useAdminStore.getState().clearUsersError();
      useAdminStore.getState().clearSelectedUser();
    });

    expect(useAdminStore.getState().usersError).toBeNull();
    expect(useAdminStore.getState().selectedUser).toBeNull();
  });

  it('fetches audit logs and updates pagination', async () => {
    adminService.getAdminAuditLogs.mockResolvedValueOnce({
      logs: [{ id: 9, action: 'user_created' }],
      pagination: { currentPage: 3, totalPages: 7, totalRecords: 128, perPage: 50 },
    });

    await act(async () => {
      await useAdminStore.getState().fetchAdminAuditLogs(3, { action: 'user_created' }, 50);
    });

    expect(adminService.getAdminAuditLogs).toHaveBeenCalledWith(3, 50, { action: 'user_created' });
    expect(useAdminStore.getState().auditLogs).toHaveLength(1);
    expect(useAdminStore.getState().auditLogsPagination).toMatchObject({
      currentPage: 3,
      totalPages: 7,
      totalRecords: 128,
      perPage: 50,
    });
    expect(useAdminStore.getState().auditLogsError).toBeNull();
  });

  it('stores an audit logs error when fetchAdminAuditLogs fails', async () => {
    adminService.getAdminAuditLogs.mockRejectedValueOnce(new Error('audit failed'));

    await act(async () => {
      try {
        await useAdminStore.getState().fetchAdminAuditLogs(1);
      } catch (error) {
        expect(error.message).toBe('audit failed');
      }
    });

    expect(useAdminStore.getState().auditLogsLoading).toBe(false);
    expect(useAdminStore.getState().auditLogsError).toBe('audit failed');
  });

  it('updates audit log filters and refetches page one', async () => {
    adminService.getAdminAuditLogs.mockResolvedValueOnce({
      logs: [],
      pagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 50 },
    });

    await act(async () => {
      await useAdminStore.getState().setAuditLogsFilter('entityType', 'user');
    });

    expect(useAdminStore.getState().auditLogsFilters).toMatchObject({
      action: null,
      userId: null,
      entityType: 'user',
      dateFrom: null,
      dateTo: null,
    });
    expect(adminService.getAdminAuditLogs).toHaveBeenCalledWith(
      1,
      50,
      { entityType: 'user', action: null, userId: null, dateFrom: null, dateTo: null }
    );
  });

  it('clears the audit logs error', () => {
    useAdminStore.setState({ auditLogsError: 'audit error' });

    act(() => {
      useAdminStore.getState().clearAuditLogsError();
    });

    expect(useAdminStore.getState().auditLogsError).toBeNull();
  });

  it('fetches settings', async () => {
    adminService.getAdminSettings.mockResolvedValueOnce({
      settings: [
        { key: 'allowed_weight_units', value: ['kg', 'lb'], type: 'json', changed: false },
        { key: 'max_plan_days_per_week', value: 6, type: 'number', changed: false },
      ],
    });

    await act(async () => {
      await useAdminStore.getState().fetchAdminSettings();
    });

    expect(adminService.getAdminSettings).toHaveBeenCalledTimes(1);
    expect(useAdminStore.getState().settings).toHaveLength(2);
    expect(useAdminStore.getState().settingsLoading).toBe(false);
    expect(useAdminStore.getState().settingsError).toBeNull();
  });

  it('optimistically updates a setting and clears the changed flag on success', async () => {
    useAdminStore.setState({
      settings: [{ key: 'app_name', value: 'Workout App', changed: false }],
      settingsChanged: {},
    });
    adminService.updateAdminSetting.mockResolvedValueOnce({
      success: true,
      setting: { key: 'app_name', value: 'Gym', changed: false },
    });

    await act(async () => {
      await useAdminStore.getState().updateAdminSetting('app_name', 'Gym');
    });

    expect(adminService.updateAdminSetting).toHaveBeenCalledWith('app_name', 'Gym');
    expect(useAdminStore.getState().settings[0]).toMatchObject({
      key: 'app_name',
      value: 'Gym',
      changed: false,
    });
    expect(useAdminStore.getState().settingsChanged.app_name).toBe(false);
    expect(useAdminStore.getState().settingsError).toBeNull();
  });

  it('rolls back a setting update when the server update fails', async () => {
    useAdminStore.setState({
      settings: [{ key: 'app_name', value: 'Workout App', changed: false }],
      settingsChanged: {},
    });
    adminService.updateAdminSetting.mockRejectedValueOnce(new Error('save failed'));

    await act(async () => {
      try {
        await useAdminStore.getState().updateAdminSetting('app_name', 'Gym');
      } catch (error) {
        expect(error.message).toBe('save failed');
      }
    });

    expect(useAdminStore.getState().settings[0]).toMatchObject({
      key: 'app_name',
      value: 'Workout App',
      changed: false,
    });
    expect(useAdminStore.getState().settingsError).toBe('save failed');
  });

  it('resets settings changes and broadcast form state', () => {
    useAdminStore.setState({
      settingsChanged: { app_name: 'Gym' },
      broadcastNotification: { id: 1 },
      broadcastError: 'boom',
    });

    act(() => {
      useAdminStore.getState().resetSettingsChanges();
      useAdminStore.getState().resetBroadcastForm();
    });

    expect(useAdminStore.getState().settingsChanged).toEqual({});
    expect(useAdminStore.getState().broadcastNotification).toBeNull();
    expect(useAdminStore.getState().broadcastError).toBeNull();
  });

  it('creates a broadcast notification and stores the response', async () => {
    adminService.createAdminNotification.mockResolvedValueOnce({
      success: true,
      notification: { id: 42, title: 'Maintenance', body: 'Tonight' },
    });

    await act(async () => {
      await useAdminStore.getState().createAdminNotification({
        targetUsers: 'all',
        type: 'announcement',
        title: 'Maintenance',
        body: 'Tonight',
      });
    });

    expect(adminService.createAdminNotification).toHaveBeenCalledWith({
      targetUsers: 'all',
      type: 'announcement',
      title: 'Maintenance',
      body: 'Tonight',
    });
    expect(useAdminStore.getState().broadcastNotification).toMatchObject({
      id: 42,
      title: 'Maintenance',
    });
    expect(useAdminStore.getState().broadcastLoading).toBe(false);
    expect(useAdminStore.getState().broadcastError).toBeNull();
  });

  it('stores a broadcast error when notification creation fails', async () => {
    adminService.createAdminNotification.mockRejectedValueOnce(new Error('send failed'));

    await act(async () => {
      try {
        await useAdminStore.getState().createAdminNotification({
          targetUsers: 'all',
          type: 'announcement',
          title: 'Maintenance',
          body: 'Tonight',
        });
      } catch (error) {
        expect(error.message).toBe('send failed');
      }
    });

    expect(useAdminStore.getState().broadcastLoading).toBe(false);
    expect(useAdminStore.getState().broadcastError).toBe('send failed');
  });

  it('clears all admin errors', () => {
    useAdminStore.setState({
      usersError: 'users',
      auditLogsError: 'audit',
      settingsError: 'settings',
      broadcastError: 'broadcast',
      adminError: 'admin',
    });

    act(() => {
      useAdminStore.getState().clearAdminError();
    });

    expect(useAdminStore.getState().usersError).toBeNull();
    expect(useAdminStore.getState().auditLogsError).toBeNull();
    expect(useAdminStore.getState().settingsError).toBeNull();
    expect(useAdminStore.getState().broadcastError).toBeNull();
    expect(useAdminStore.getState().adminError).toBeNull();
  });

  it('sets admin loading state', () => {
    act(() => {
      useAdminStore.getState().setAdminLoading(true);
    });

    expect(useAdminStore.getState().adminLoading).toBe(true);
  });
});
