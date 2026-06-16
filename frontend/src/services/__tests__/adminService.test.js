import api from '../api';
import {
  createAdminNotification,
  getAdminAuditLogs,
  getAdminSettings,
  getAdminUserDetail,
  getAdminUsers,
  updateAdminSetting,
  updateAdminUserStatus,
} from '../adminService';

vi.mock('../api');

describe('adminService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and normalizes admin users', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          items: [
            {
              id: 1,
              email: 'admin@yahoo.com',
              is_active: true,
              created_at: '2026-04-26T00:00:00.000Z',
              updated_at: '2026-04-26T00:00:00.000Z',
            },
          ],
          total: 1,
          page: 1,
          per_page: 20,
          total_pages: 1,
        },
      },
    });

    const result = await getAdminUsers();

    expect(api.get).toHaveBeenCalledWith('/admin/users?page=1&per_page=20');
    expect(result.users[0]).toMatchObject({
      id: 1,
      email: 'admin@yahoo.com',
      status: 'active',
    });
  });

  it('validates pagination arguments', async () => {
    await expect(getAdminUsers(0)).rejects.toThrow('page must be a positive integer');
  });

  it('fetches a single user detail', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          user: {
            id: 4,
            email: 'admin@yahoo.com',
            is_active: true,
            created_at: '2026-04-26T00:00:00.000Z',
            updated_at: '2026-04-26T00:00:00.000Z',
          },
        },
      },
    });

    const result = await getAdminUserDetail(4);

    expect(result).toMatchObject({
      id: 4,
      email: 'admin@yahoo.com',
      status: 'active',
    });
  });

  it('updates user status', async () => {
    api.patch.mockResolvedValueOnce({
      data: {
        data: {
          user: {
            id: 4,
            email: 'admin@yahoo.com',
            is_active: false,
            created_at: '2026-04-26T00:00:00.000Z',
            updated_at: '2026-04-26T00:00:00.000Z',
          },
        },
      },
    });

    const result = await updateAdminUserStatus(4, 'inactive');

    expect(api.patch).toHaveBeenCalledWith('/admin/users/4/status', {
      is_active: false,
      reason: '',
      status: 'inactive',
    });
    expect(result.user.status).toBe('inactive');
  });

  it('fetches admin audit logs', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          items: [
            {
              id: 99,
              action: 'user_created',
              entity_type: 'user',
              entity_id: 1,
              created_at: '2026-04-26T00:00:00.000Z',
            },
          ],
          total: 1,
          page: 1,
          per_page: 50,
          total_pages: 1,
        },
      },
    });

    const result = await getAdminAuditLogs();

    expect(result.logs[0]).toMatchObject({
      id: 99,
      action: 'user_created',
    });
  });

  it('fetches admin settings', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          items: [
            {
              setting_key: 'app_name',
              setting_value: 'Workout App',
              updated_at: '2026-04-26T00:00:00.000Z',
            },
          ],
        },
      },
    });

    const result = await getAdminSettings();

    expect(result.settings.find((setting) => setting.key === 'app_name')).toBeTruthy();
  });

  it('updates admin settings', async () => {
    api.patch.mockResolvedValueOnce({
      data: {
        data: {
          setting: {
            setting_key: 'app_name',
            setting_value: 'Gym',
            updated_at: '2026-04-26T00:00:00.000Z',
          },
        },
      },
    });

    const result = await updateAdminSetting('app_name', 'Gym');

    expect(api.patch).toHaveBeenCalledWith('/admin/settings/app_name', {
      setting_value: 'Gym',
    });
    expect(result.setting.key).toBe('app_name');
  });

  it('broadcasts notifications to all users', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: {
          items: [
            { id: 1, email: 'user1@example.com', is_active: true },
          ],
          total: 1,
          page: 1,
          per_page: 100,
          total_pages: 1,
        },
      },
    });

    api.post.mockResolvedValueOnce({
      data: {
        data: {
          notification: {
            id: 10,
            created_at: '2026-04-26T00:00:00.000Z',
          },
        },
      },
    });

    const result = await createAdminNotification({
      targetUsers: 'all',
      type: 'announcement',
      title: 'Heads up',
      body: 'Maintenance tonight.',
    });

    expect(api.post).toHaveBeenCalledWith('/admin/notifications', {
      user_id: 1,
      type: 'announcement',
      title: 'Heads up',
      body: 'Maintenance tonight.',
    });
    expect(result.sent_count).toBe(1);
  });
});

