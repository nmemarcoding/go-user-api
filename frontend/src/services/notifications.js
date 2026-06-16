import api from './api';
import { getResponseData } from './apiHelpers';

const NOTIFICATIONS_ENDPOINT = '/notifications';
const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const DEFAULT_POLL_INTERVAL_MS = 30000;

const logNotificationError = (message, error) => {
  console.error(message, error);
  throw error;
};

const getNotificationPayload = (response) => {
  const data = getResponseData(response);
  return data?.notification ?? data;
};

const getNotificationCount = (data) => {
  if (typeof data?.total === 'number') {
    return data.total;
  }

  if (Array.isArray(data?.items)) {
    return data.items.length;
  }

  return 0;
};

/**
 * Fetch a paginated list of notifications for the current user.
 *
 * @param {number} [page=1] - The page number to request.
 * @param {number} [limit=10] - The number of notifications per page.
 * @returns {Promise<object>} A paginated notifications response.
 */
export const getNotifications = async (page = DEFAULT_PAGE, limit = DEFAULT_PER_PAGE) => {
  try {
    const response = await api.get(`${NOTIFICATIONS_ENDPOINT}?page=${page}&per_page=${limit}`);
    return getResponseData(response);
  } catch (error) {
    return logNotificationError('Error fetching notifications:', error);
  }
};

/**
 * Fetch a single notification by id.
 *
 * @param {number|string} notificationId - The notification identifier.
 * @returns {Promise<object>} The requested notification.
 */
export const getNotification = async (notificationId) => {
  try {
    const response = await api.get(`${NOTIFICATIONS_ENDPOINT}/${notificationId}`);
    return getNotificationPayload(response);
  } catch (error) {
    return logNotificationError('Error fetching notification:', error);
  }
};

/**
 * Mark a notification as read.
 *
 * @param {number|string} notificationId - The notification identifier.
 * @returns {Promise<object>} The updated notification.
 */
export const markAsRead = async (notificationId) => {
  try {
    const response = await api.post(`${NOTIFICATIONS_ENDPOINT}/${notificationId}/read`);
    return getNotificationPayload(response);
  } catch (error) {
    return logNotificationError('Error marking notification as read:', error);
  }
};

/**
 * Mark a notification as unread.
 *
 * @param {number|string} notificationId - The notification identifier.
 * @returns {Promise<object>} The updated notification.
 */
export const markAsUnread = async (notificationId) => {
  try {
    const response = await api.post(`${NOTIFICATIONS_ENDPOINT}/${notificationId}/unread`);
    return getNotificationPayload(response);
  } catch (error) {
    return logNotificationError('Error marking notification as unread:', error);
  }
};

/**
 * Mark all notifications as read.
 *
 * @returns {Promise<object>} A success payload including the updated count.
 */
export const markAllAsRead = async () => {
  try {
    const response = await api.post(`${NOTIFICATIONS_ENDPOINT}/read-all`);
    return getResponseData(response);
  } catch (error) {
    return logNotificationError('Error marking all notifications as read:', error);
  }
};

/**
 * Delete a notification.
 *
 * @param {number|string} notificationId - The notification identifier.
 * @returns {Promise<object>} The deleted notification payload.
 */
export const deleteNotification = async (notificationId) => {
  try {
    const response = await api.delete(`${NOTIFICATIONS_ENDPOINT}/${notificationId}`);
    return getNotificationPayload(response);
  } catch (error) {
    return logNotificationError('Error deleting notification:', error);
  }
};

/**
 * Start polling notifications and notify the caller when the total count changes.
 *
 * @param {(data: object) => void} onNewNotifications - Called when notification count changes.
 * @param {number} [intervalMs=30000] - Polling interval in milliseconds.
 * @returns {() => void} Cleanup function that stops polling.
 */
export const startNotificationPolling = (
  onNewNotifications,
  intervalMs = DEFAULT_POLL_INTERVAL_MS
) => {
  let active = true;
  let previousCount = null;

  const poll = async () => {
    try {
      const data = await getNotifications();
      const nextCount = getNotificationCount(data);

      if (previousCount !== null && nextCount !== previousCount) {
        onNewNotifications(data);
      }

      previousCount = nextCount;
    } catch (error) {
      console.error('Error polling notifications:', error);
    }
  };

  poll();

  const intervalId = setInterval(() => {
    if (!active) {
      return;
    }

    poll();
  }, intervalMs);

  return () => {
    active = false;
    clearInterval(intervalId);
  };
};
