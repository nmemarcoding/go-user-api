import api from './api';
import { getResponseData } from './apiHelpers';
import {
  formatAdminDateTime,
  getDefaultSettingsMap,
  normalizeAdminUser,
  parseSettingValue,
  serializeSettingValue,
  settingsCatalog,
  settingsCatalogMap,
  toBooleanFromStatus,
} from '../utils/admin';
import { getApiErrorMessage } from '../utils/apiError';

const DEFAULT_USERS_PAGE_SIZE = 20;
const DEFAULT_AUDIT_LOGS_PAGE_SIZE = 50;

const validatePositiveInteger = (value, label) => {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer`);
  }
};

const normalizePagination = (data, fallbackPageSize) => ({
  currentPage: Number(data?.page ?? 1),
  totalPages: Number(data?.total_pages ?? 1),
  totalRecords: Number(data?.total ?? 0),
  perPage: Number(data?.per_page ?? fallbackPageSize),
});

const normalizeApiError = (error, fallbackMessage) => {
  const message = getApiErrorMessage(error) || fallbackMessage;
  const apiError = new Error(message);
  apiError.status = error?.response?.status ?? null;
  apiError.originalError = error;
  return apiError;
};

const formatFilterStatus = (status) => {
  const normalized = String(status || '').trim().toLowerCase();
  if (normalized === 'active') {
    return true;
  }
  if (normalized === 'inactive' || normalized === 'suspended') {
    return false;
  }
  return undefined;
};

const normalizeUsersPayload = (items = []) => items.map((item) => normalizeAdminUser(item));

const normalizeAuditLog = (log) => {
  const metadata = log?.metadata_json;
  let details = metadata ?? null;

  if (typeof metadata === 'string') {
    try {
      details = JSON.parse(metadata);
    } catch {
      details = metadata;
    }
  }

  const actionLabel = String(log?.action || '')
    .split('_')
    .filter(Boolean)
    .join(' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return {
    ...log,
    details,
    action_label: actionLabel || 'Audit log',
    performed_at: formatAdminDateTime(log?.created_at),
    performed_by: log?.user_id ?? null,
  };
};

const normalizeSetting = (setting) => {
  const catalog = settingsCatalogMap[setting.setting_key] || {};
  const value = parseSettingValue(setting.setting_value, catalog.type || 'string');

  return {
    key: setting.setting_key,
    value,
    rawValue: setting.setting_value,
    type: catalog.type || 'string',
    label: catalog.label || setting.setting_key,
    category: catalog.category || 'General',
    description: catalog.description || `System setting: ${setting.setting_key}`,
    options: catalog.options || null,
    validation: catalog.validation || null,
    updated_at: setting.updated_at || null,
    updated_by: setting.updated_by || null,
    changed: false,
  };
};

const mergeDefaultSettings = (items = []) => {
  const current = new Map(items.map((item) => [item.key, item]));
  const defaults = getDefaultSettingsMap();

  settingsCatalog.forEach((catalogItem) => {
    if (!current.has(catalogItem.key)) {
      current.set(catalogItem.key, normalizeSetting({
        setting_key: catalogItem.key,
        setting_value: serializeSettingValue(defaults[catalogItem.key]),
        updated_at: null,
      }));
    }
  });

  return Array.from(current.values()).sort((left, right) =>
    `${left.category}:${left.label}`.localeCompare(`${right.category}:${right.label}`)
  );
};

const sendNotificationToUser = async (payload) => {
  const response = await api.post('/admin/notifications', payload);
  return getResponseData(response);
};

/**
 * Fetch a paginated, filterable list of admin users.
 *
 * @param {number} page
 * @param {number} limit
 * @param {object} filters
 * @returns {Promise<{users: Array, pagination: object}>}
 */
export async function getAdminUsers(page = 1, limit = DEFAULT_USERS_PAGE_SIZE, filters = {}) {
  validatePositiveInteger(page, 'page');
  validatePositiveInteger(limit, 'limit');

  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('per_page', String(limit));

  const search = String(filters.search || '').trim();
  if (search) {
    params.set('search', search);
  }

  const status = formatFilterStatus(filters.status);
  if (typeof status === 'boolean') {
    params.set('is_active', String(status));
  }

  try {
    const response = await api.get(`/admin/users?${params.toString()}`);
    const data = getResponseData(response) || {};
    return {
      users: normalizeUsersPayload(data.items || []),
      pagination: normalizePagination(data, limit),
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch admin users');
  }
}

/**
 * Fetch a single admin user record.
 *
 * @param {number} userId
 * @returns {Promise<object>}
 */
export async function getAdminUserDetail(userId) {
  validatePositiveInteger(Number(userId), 'userId');

  try {
    const response = await api.get(`/admin/users/${userId}`);
    const data = getResponseData(response) || {};
    const user = normalizeAdminUser(data.user);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      ...user,
      profile_image_url: user.profile_image_url || null,
      bio: user.bio || null,
      total_workouts: Number(user.total_workouts || 0),
      total_exercises: Number(user.total_exercises || 0),
      total_duration_minutes: Number(user.total_duration_minutes || 0),
      current_weight: user.current_weight ?? null,
      goal_weight: user.goal_weight ?? null,
      recent_workouts: Array.isArray(user.recent_workouts) ? user.recent_workouts : [],
      recent_notifications: Array.isArray(user.recent_notifications) ? user.recent_notifications : [],
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch user details');
  }
}

export async function getAdminUserWorkoutHistory(userId) {
  validatePositiveInteger(Number(userId), 'userId');

  try {
    const response = await api.get(`/admin/users/${userId}/workout-history`);
    const data = getResponseData(response) || {};
    return {
      items: Array.isArray(data.items) ? data.items : [],
      pagination: data.pagination || null,
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch user workout history');
  }
}

export async function getAdminUserWeightLogs(userId) {
  validatePositiveInteger(Number(userId), 'userId');

  try {
    const response = await api.get(`/admin/users/${userId}/weight-logs`);
    const data = getResponseData(response) || {};
    return {
      items: Array.isArray(data.items) ? data.items : [],
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch user weight logs');
  }
}

export async function getAdminUserCurrentPlan(userId) {
  validatePositiveInteger(Number(userId), 'userId');

  try {
    const response = await api.get(`/admin/users/${userId}/plan`);
    const data = getResponseData(response) || {};
    return {
      enrollment: data.enrollment || null,
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch user plan');
  }
}

export async function getAdminUserDashboard(userId) {
  validatePositiveInteger(Number(userId), 'userId');

  try {
    const response = await api.get(`/admin/users/${userId}/dashboard`);
    const data = getResponseData(response) || {};
    return data;
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch user dashboard');
  }
}

/**
 * Update a user's active status.
 *
 * @param {number} userId
 * @param {string} status
 * @param {string} reason
 * @returns {Promise<object>}
 */
export async function updateAdminUserStatus(userId, status, reason = '') {
  validatePositiveInteger(Number(userId), 'userId');

  const normalizedStatus = String(status || '').trim().toLowerCase();
  if (!['active', 'inactive', 'suspended'].includes(normalizedStatus)) {
    throw new Error('Status must be active, inactive, or suspended');
  }

  try {
    const response = await api.patch(`/admin/users/${userId}/status`, {
      is_active: toBooleanFromStatus(normalizedStatus),
      reason,
      status: normalizedStatus,
    });
    const data = getResponseData(response) || {};
    const user = normalizeAdminUser(data.user);

    return {
      success: true,
      message: 'User status updated successfully',
      user: user || {
        id: Number(userId),
        status: normalizedStatus,
        updated_at: new Date().toISOString(),
      },
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to update user status');
  }
}

/**
 * Fetch paginated audit logs.
 *
 * @param {number} page
 * @param {number} limit
 * @param {object} filters
 * @returns {Promise<{logs: Array, pagination: object}>}
 */
export async function getAdminAuditLogs(page = 1, limit = DEFAULT_AUDIT_LOGS_PAGE_SIZE, filters = {}) {
  validatePositiveInteger(page, 'page');
  validatePositiveInteger(limit, 'limit');

  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('per_page', String(limit));

  if (filters.userId) {
    params.set('user_id', String(filters.userId));
  }

  if (filters.action) {
    params.set('action', String(filters.action));
  }

  if (filters.entityType) {
    params.set('entity_type', String(filters.entityType));
  }

  try {
    const response = await api.get(`/admin/audit-logs?${params.toString()}`);
    const data = getResponseData(response) || {};
    const logs = (data.items || []).map(normalizeAuditLog);

    return {
      logs,
      pagination: normalizePagination(data, limit),
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch audit logs');
  }
}

/**
 * Fetch system settings.
 *
 * @returns {Promise<{settings: Array}>}
 */
export async function getAdminSettings() {
  try {
    const response = await api.get('/admin/settings');
    const data = getResponseData(response) || {};
    const settings = mergeDefaultSettings((data.items || []).map(normalizeSetting));
    return { settings };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to fetch settings');
  }
}

/**
 * Update a single system setting.
 *
 * @param {string} settingKey
 * @param {*} value
 * @returns {Promise<object>}
 */
export async function updateAdminSetting(settingKey, value) {
  const key = String(settingKey || '').trim();
  if (!key) {
    throw new Error('settingKey is required');
  }

  try {
    const response = await api.patch(`/admin/settings/${key}`, {
      setting_value: serializeSettingValue(value),
    });
    const data = getResponseData(response) || {};
    const setting = data.setting ? normalizeSetting(data.setting) : null;

    return {
      success: true,
      message: 'Setting updated successfully',
      setting: setting || {
        key,
        value,
        updated_at: new Date().toISOString(),
      },
    };
  } catch (error) {
    throw normalizeApiError(error, 'Failed to update setting');
  }
}

/**
 * Create notification(s) for one user, many users, or all users.
 *
 * @param {object} notificationData
 * @returns {Promise<object>}
 */
export async function createAdminNotification(notificationData) {
  const payload = {
    type: String(notificationData?.type || '').trim(),
    title: String(notificationData?.title || '').trim(),
    body: String(notificationData?.body || '').trim(),
  };

  if (!payload.type || !payload.title || !payload.body) {
    throw new Error('type, title, and body are required');
  }

  const targetUsers = notificationData?.targetUsers ?? notificationData?.target_users ?? 'all';
  const scheduledFor = notificationData?.scheduledFor ?? notificationData?.scheduled_for ?? null;
  const priority = String(notificationData?.priority || 'medium').trim().toLowerCase();

  let recipients = [];

  if (targetUsers === 'all') {
    const firstPage = await getAdminUsers(1, 100, {});
    recipients = [...firstPage.users];
    let { currentPage, totalPages } = firstPage.pagination;

    while (currentPage < totalPages) {
      currentPage += 1;
      const nextPage = await getAdminUsers(currentPage, 100, {});
      recipients = recipients.concat(nextPage.users);
      totalPages = nextPage.pagination.totalPages;
    }
  } else if (Array.isArray(targetUsers)) {
    recipients = targetUsers.map((userId) => ({ id: Number(userId) })).filter((user) => user.id > 0);
  } else {
    throw new Error('targetUsers must be "all" or an array of user IDs');
  }

  if (recipients.length === 0) {
    throw new Error('At least one target user is required');
  }

  const notifications = [];
  for (const recipient of recipients) {
    const result = await sendNotificationToUser({
      user_id: recipient.id,
      ...payload,
    });
    notifications.push(result?.notification || result);
  }

  const latestNotification = notifications[0] || null;

  return {
    success: true,
    message: `Notification sent to ${notifications.length} user${notifications.length === 1 ? '' : 's'}`,
    notification: latestNotification || {
      id: Date.now(),
      created_at: new Date().toISOString(),
      sent_count: notifications.length,
      scheduled: Boolean(scheduledFor),
      priority,
      scheduled_for: scheduledFor,
    },
    notifications,
    sent_count: notifications.length,
    scheduled: Boolean(scheduledFor),
    scheduled_for: scheduledFor,
    priority,
  };
}

export const adminSettingDefaults = settingsCatalog.reduce((map, setting) => {
  map[setting.key] = setting.defaultValue;
  return map;
}, {});

