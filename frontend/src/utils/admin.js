import { getAccessToken } from '../services/tokenStorage';
import { parseTimestamp } from './formatters';

export const ADMIN_EMAILS = ['admin@yahoo.com'];

const decodeBase64Url = (value) => {
  const normalized = String(value || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const padding = normalized.length % 4;
  const padded = `${normalized}${padding ? '='.repeat(4 - padding) : ''}`;

  if (typeof atob === 'function') {
    return atob(padded);
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(padded, 'base64').toString('utf8');
  }

  return '';
};

export const getEmailFromAccessToken = () => {
  const token = getAccessToken();

  if (!token) {
    return '';
  }

  const parts = String(token).split('.');
  if (parts.length < 2) {
    return '';
  }

  try {
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    return String(payload?.email || payload?.sub || '').trim().toLowerCase();
  } catch {
    return '';
  }
};

export const isAdminUser = (user) => {
  const email = String(user?.email || '').trim().toLowerCase();
  const tokenEmail = getEmailFromAccessToken();
  const role = String(user?.role || user?.role_code || '').trim().toLowerCase();
  const roleId = Number(user?.role_id ?? user?.roleID ?? NaN);

  return (
    ADMIN_EMAILS.includes(email) ||
    ADMIN_EMAILS.includes(tokenEmail) ||
    role === 'admin' ||
    roleId === 2
  );
};

export const getDisplayNameFromEmail = (email) => {
  const localPart = String(email || '').split('@')[0].trim();
  if (!localPart) {
    return 'Unknown User';
  }

  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

export const formatAdminDate = (value) => {
  if (!value) {
    return '—';
  }

  const date = parseTimestamp(value);
  if (!date || Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatAdminDateTime = (value) => {
  if (!value) {
    return '—';
  }

  const date = parseTimestamp(value);
  if (!date || Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const formatAdminRelativeTime = (value) => {
  if (!value) {
    return '—';
  }

  const date = parseTimestamp(value);
  if (!date || Number.isNaN(date.getTime())) {
    return '—';
  }

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return 'just now';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

export const normalizeAdminStatus = (user) => (user?.is_active ? 'active' : 'inactive');

export const normalizeAdminUser = (user) => {
  if (!user) {
    return null;
  }

  const email = String(user.email || '').trim();
  const displayName = getDisplayNameFromEmail(email);

  return {
    ...user,
    name: user.name || displayName,
    status: normalizeAdminStatus(user),
    last_login: user.last_login_at || null,
    created_at: user.created_at || null,
    updated_at: user.updated_at || null,
    total_workouts: Number(user.total_workouts ?? 0),
    total_exercises: Number(user.total_exercises ?? 0),
    total_duration_minutes: Number(user.total_duration_minutes ?? 0),
    current_weight: user.current_weight ?? null,
    goal_weight: user.goal_weight ?? null,
    profile_image_url: user.profile_image_url ?? null,
    bio: user.bio ?? null,
    recent_workouts: Array.isArray(user.recent_workouts) ? user.recent_workouts : [],
    recent_notifications: Array.isArray(user.recent_notifications) ? user.recent_notifications : [],
  };
};

export const toBooleanFromStatus = (status) => {
  const normalized = String(status || '').trim().toLowerCase();
  if (normalized === 'active') {
    return true;
  }

  if (normalized === 'inactive' || normalized === 'suspended') {
    return false;
  }

  throw new Error('Status must be active, inactive, or suspended');
};

export const serializeSettingValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};

export const parseSettingValue = (value, type = 'string') => {
  if (value === null || value === undefined) {
    return '';
  }

  if (type === 'boolean') {
    return value === true || value === 'true' || value === '1';
  }

  if (type === 'number') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (type === 'json') {
    if (typeof value === 'object') {
      return value;
    }

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  return String(value);
};

export const settingsCatalog = [
  { key: 'app_name', label: 'App Name', category: 'System', type: 'string', defaultValue: 'Workout App', description: 'The display name of the application.' },
  { key: 'maintenance_mode', label: 'Maintenance Mode', category: 'System', type: 'boolean', defaultValue: false, description: 'Temporarily prevent new sessions from starting.' },
  { key: 'debug_mode', label: 'Debug Mode', category: 'System', type: 'boolean', defaultValue: false, description: 'Show extra diagnostic details for admins.' },
  { key: 'max_users', label: 'Max Users', category: 'Users', type: 'number', defaultValue: 1000, description: 'Maximum number of user accounts allowed.' },
  { key: 'allow_signups', label: 'Allow Signups', category: 'Users', type: 'boolean', defaultValue: true, description: 'Allow new users to register.' },
  { key: 'require_email_verify', label: 'Require Email Verification', category: 'Users', type: 'boolean', defaultValue: true, description: 'Require new users to confirm their email.' },
  { key: 'session_timeout_minutes', label: 'Session Timeout', category: 'Users', type: 'number', defaultValue: 30, description: 'Minutes before an auth session should expire.' },
  { key: 'password_min_length', label: 'Password Min Length', category: 'Users', type: 'number', defaultValue: 8, description: 'Minimum password length for new passwords.' },
  { key: 'allowed_height_units', label: 'Allowed Height Units', category: 'Users', type: 'json', defaultValue: ['cm', 'ft_in'], description: 'Permitted height input units.' },
  { key: 'allowed_weight_units', label: 'Allowed Weight Units', category: 'Users', type: 'json', defaultValue: ['kg', 'lb'], description: 'Permitted weight input units.' },
  { key: 'notification_interval_seconds', label: 'Notification Interval', category: 'Notifications', type: 'number', defaultValue: 30, description: 'Polling interval for notifications.' },
  { key: 'max_notifications_per_page', label: 'Max Notifications Per Page', category: 'Notifications', type: 'number', defaultValue: 20, description: 'Maximum notifications shown in one page.' },
  { key: 'enable_push_notifications', label: 'Enable Push Notifications', category: 'Notifications', type: 'boolean', defaultValue: true, description: 'Allow push delivery where supported.' },
  { key: 'notification_retention_days', label: 'Retention Days', category: 'Notifications', type: 'number', defaultValue: 30, description: 'How long notifications remain visible.' },
  { key: 'smtp_host', label: 'SMTP Host', category: 'Email', type: 'string', defaultValue: 'smtp.gmail.com', description: 'Mail server host used for outgoing email.' },
  { key: 'smtp_port', label: 'SMTP Port', category: 'Email', type: 'number', defaultValue: 587, description: 'Mail server port used for outgoing email.' },
  { key: 'from_email', label: 'From Email', category: 'Email', type: 'string', defaultValue: 'noreply@example.com', description: 'Default sender address for emails.' },
  { key: 'enable_tls', label: 'Enable TLS', category: 'Email', type: 'boolean', defaultValue: true, description: 'Use TLS for outgoing email connections.' },
];

export const settingsCatalogMap = settingsCatalog.reduce((map, item) => {
  map[item.key] = item;
  return map;
}, {});

export const getDefaultSettingsMap = () =>
  settingsCatalog.reduce((map, item) => {
    map[item.key] = item.defaultValue;
    return map;
  }, {});
