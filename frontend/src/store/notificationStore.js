import { create } from 'zustand';
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
} from '../services/notifications';

const DEFAULT_PAGE_SIZE = 10;

const countUnreadNotifications = (notifications) =>
  notifications.filter((notification) => !notification?.read_at).length;

const mergeNotifications = (existingNotifications, newNotifications, page) =>
  page === 1 ? newNotifications : [...existingNotifications, ...newNotifications];

const updateNotificationList = (notifications, notificationId, updater) =>
  notifications.map((notification) =>
    notification.id === notificationId ? updater(notification) : notification
  );

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  hasMore: true,

  fetchNotifications: async (page = 1) => {
    set({ isLoading: true, error: null });

    try {
      const data = await getNotifications(page, DEFAULT_PAGE_SIZE);
      const items = Array.isArray(data?.items) ? data.items : [];
      const nextNotifications = mergeNotifications(get().notifications, items, page);
      const unreadCount = countUnreadNotifications(nextNotifications);
      const totalPages = data?.total_pages ?? 1;

      set({
        notifications: nextNotifications,
        unreadCount,
        currentPage: page,
        totalPages,
        hasMore: page < totalPages,
        isLoading: false,
        error: null,
      });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: error?.message || 'Failed to fetch notifications',
      });
      return null;
    }
  },

  markNotificationAsRead: async (notificationId) => {
    set({ error: null });

    try {
      const notification = await markAsRead(notificationId);
      const notifications = updateNotificationList(get().notifications, notificationId, (item) => ({
        ...item,
        ...notification,
      }));

      set({
        notifications,
        unreadCount: countUnreadNotifications(notifications),
        error: null,
      });

      return notification;
    } catch (error) {
      set({ error: error?.message || 'Failed to update notification' });
      return null;
    }
  },

  markAllNotificationsAsRead: async () => {
    set({ error: null });

    try {
      const result = await markAllAsRead();
      const notifications = get().notifications.map((notification) => ({
        ...notification,
        is_read: true,
        read_at: notification.read_at ?? new Date().toISOString(),
      }));

      set({
        notifications,
        unreadCount: 0,
        error: null,
      });

      return result;
    } catch (error) {
      set({ error: error?.message || 'Failed to update notifications' });
      return null;
    }
  },

  removeNotification: async (notificationId) => {
    set({ error: null });

    try {
      const removedNotification = await deleteNotification(notificationId);
      const notifications = get().notifications.filter(
        (notification) => notification.id !== notificationId
      );

      set({
        notifications,
        unreadCount: countUnreadNotifications(notifications),
        error: null,
      });

      return removedNotification;
    } catch (error) {
      set({ error: error?.message || 'Failed to remove notification' });
      return null;
    }
  },

  clearError: () => set({ error: null }),

  loadMore: async () => {
    const { currentPage, hasMore, isLoading, fetchNotifications } = get();

    if (!hasMore || isLoading) {
      return get().notifications;
    }

    return fetchNotifications(currentPage + 1);
  },
}));

export default useNotificationStore;
