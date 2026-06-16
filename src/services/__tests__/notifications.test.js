import api from '../api';
import {
  deleteNotification,
  getNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
  markAsUnread,
  startNotificationPolling,
} from '../notifications';

vi.mock('../api');

const flushPendingPromises = async (times = 3) => {
  for (let index = 0; index < times; index += 1) {
    await Promise.resolve();
  }
};

describe('notifications service', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('getNotifications', () => {
    it('calls the notifications list endpoint with page and limit', async () => {
      const payload = { items: [], total: 0, page: 2, per_page: 15, total_pages: 0 };
      api.get.mockResolvedValueOnce({ data: { data: payload } });

      const result = await getNotifications(2, 15);

      expect(api.get).toHaveBeenCalledWith('/notifications?page=2&per_page=15');
      expect(result).toEqual(payload);
    });

    it('uses default pagination values', async () => {
      api.get.mockResolvedValueOnce({ data: { data: { items: [], total: 0 } } });

      await getNotifications();

      expect(api.get).toHaveBeenCalledWith('/notifications?page=1&per_page=10');
    });

    it('passes through invalid params to backend validation', async () => {
      api.get.mockResolvedValueOnce({ data: { data: { items: [], total: 0 } } });

      await getNotifications(0, -5);

      expect(api.get).toHaveBeenCalledWith('/notifications?page=0&per_page=-5');
    });

    it('logs and rethrows list errors', async () => {
      const error = new Error('list failed');
      api.get.mockRejectedValueOnce(error);

      await expect(getNotifications(1, 10)).rejects.toThrow('list failed');
      expect(console.error).toHaveBeenCalledWith('Error fetching notifications:', error);
    });
  });

  describe('getNotification', () => {
    it('calls the notification detail endpoint', async () => {
      const notification = { id: 42, title: 'Hello' };
      api.get.mockResolvedValueOnce({ data: { data: { notification } } });

      const result = await getNotification(42);

      expect(api.get).toHaveBeenCalledWith('/notifications/42');
      expect(result).toEqual(notification);
    });

    it('returns the raw payload if the notification is not nested', async () => {
      const notification = { id: 7, title: 'Raw payload' };
      api.get.mockResolvedValueOnce({ data: { data: notification } });

      const result = await getNotification(7);

      expect(result).toEqual(notification);
    });

    it('logs and rethrows detail errors', async () => {
      const error = new Error('detail failed');
      api.get.mockRejectedValueOnce(error);

      await expect(getNotification('bad-id')).rejects.toThrow('detail failed');
      expect(console.error).toHaveBeenCalledWith('Error fetching notification:', error);
    });
  });

  describe('markAsRead', () => {
    it('calls the read endpoint and returns the updated notification', async () => {
      const notification = { id: 4, is_read: true };
      api.post.mockResolvedValueOnce({ data: { data: { notification } } });

      const result = await markAsRead(4);

      expect(api.post).toHaveBeenCalledWith('/notifications/4/read');
      expect(result).toEqual(notification);
    });

    it('logs and rethrows read errors', async () => {
      const error = new Error('read failed');
      api.post.mockRejectedValueOnce(error);

      await expect(markAsRead(4)).rejects.toThrow('read failed');
      expect(console.error).toHaveBeenCalledWith('Error marking notification as read:', error);
    });
  });

  describe('markAsUnread', () => {
    it('calls the unread endpoint and returns the updated notification', async () => {
      const notification = { id: 4, is_read: false };
      api.post.mockResolvedValueOnce({ data: { data: { notification } } });

      const result = await markAsUnread(4);

      expect(api.post).toHaveBeenCalledWith('/notifications/4/unread');
      expect(result).toEqual(notification);
    });

    it('logs and rethrows unread errors', async () => {
      const error = new Error('unread failed');
      api.post.mockRejectedValueOnce(error);

      await expect(markAsUnread(4)).rejects.toThrow('unread failed');
      expect(console.error).toHaveBeenCalledWith('Error marking notification as unread:', error);
    });
  });

  describe('markAllAsRead', () => {
    it('calls the read all endpoint', async () => {
      const payload = { updated_count: 3 };
      api.post.mockResolvedValueOnce({ data: { data: payload } });

      const result = await markAllAsRead();

      expect(api.post).toHaveBeenCalledWith('/notifications/read-all');
      expect(result).toEqual(payload);
    });

    it('logs and rethrows read all errors', async () => {
      const error = new Error('read all failed');
      api.post.mockRejectedValueOnce(error);

      await expect(markAllAsRead()).rejects.toThrow('read all failed');
      expect(console.error).toHaveBeenCalledWith('Error marking all notifications as read:', error);
    });
  });

  describe('deleteNotification', () => {
    it('calls the delete endpoint and returns the deleted notification', async () => {
      const notification = { id: 99, title: 'Removed' };
      api.delete.mockResolvedValueOnce({ data: { data: { notification } } });

      const result = await deleteNotification(99);

      expect(api.delete).toHaveBeenCalledWith('/notifications/99');
      expect(result).toEqual(notification);
    });

    it('logs and rethrows delete errors', async () => {
      const error = new Error('delete failed');
      api.delete.mockRejectedValueOnce(error);

      await expect(deleteNotification(99)).rejects.toThrow('delete failed');
      expect(console.error).toHaveBeenCalledWith('Error deleting notification:', error);
    });
  });

  describe('startNotificationPolling', () => {
    let clearIntervalSpy;
    let setIntervalSpy;
    let intervalCallback;

    beforeEach(() => {
      intervalCallback = null;
      setIntervalSpy = vi.spyOn(global, 'setInterval').mockImplementation((callback) => {
        intervalCallback = callback;
        return 123;
      });
      clearIntervalSpy = vi.spyOn(global, 'clearInterval').mockImplementation(() => {});
    });

    afterEach(() => {
      setIntervalSpy.mockRestore();
      clearIntervalSpy.mockRestore();
    });

    it('polls notifications on an interval and notifies when the count changes', async () => {
      const onNewNotifications = vi.fn();
      api.get
        .mockResolvedValueOnce({
          data: { data: { items: [{ id: 1 }], total: 1, page: 1, per_page: 10, total_pages: 1 } },
        })
        .mockResolvedValueOnce({
          data: {
            data: { items: [{ id: 1 }, { id: 2 }], total: 2, page: 1, per_page: 10, total_pages: 1 },
          },
        });

      const stopPolling = startNotificationPolling(onNewNotifications, 5000);

      expect(setInterval).toHaveBeenCalledWith(expect.any(Function), 5000);
      await flushPendingPromises();

      intervalCallback();
      await flushPendingPromises();

      expect(api.get).toHaveBeenCalledTimes(2);
      expect(onNewNotifications).toHaveBeenCalledWith({
        items: [{ id: 1 }, { id: 2 }],
        total: 2,
        page: 1,
        per_page: 10,
        total_pages: 1,
      });

      stopPolling();
    });

    it('does not notify when the count stays the same', async () => {
      const onNewNotifications = vi.fn();
      api.get
        .mockResolvedValueOnce({
          data: { data: { items: [{ id: 1 }], total: 1, page: 1, per_page: 10, total_pages: 1 } },
        })
        .mockResolvedValueOnce({
          data: { data: { items: [{ id: 2 }], total: 1, page: 1, per_page: 10, total_pages: 1 } },
        });

      const stopPolling = startNotificationPolling(onNewNotifications, 5000);

      await flushPendingPromises();

      intervalCallback();
      await flushPendingPromises();

      expect(onNewNotifications).not.toHaveBeenCalled();

      stopPolling();
    });

    it('returns a cleanup function that stops polling', async () => {
      const onNewNotifications = vi.fn();
      api.get.mockResolvedValue({ data: { data: { items: [], total: 0, page: 1, per_page: 10, total_pages: 0 } } });

      const stopPolling = startNotificationPolling(onNewNotifications, 5000);

      await flushPendingPromises();
      expect(api.get).toHaveBeenCalledTimes(1);

      stopPolling();
      expect(clearInterval).toHaveBeenCalledWith(123);

      intervalCallback();
      await flushPendingPromises();

      expect(api.get).toHaveBeenCalledTimes(1);
    });

    it('falls back to item length when total is missing', async () => {
      const onNewNotifications = vi.fn();
      api.get
        .mockResolvedValueOnce({ data: { data: null } })
        .mockResolvedValueOnce({ data: { data: { items: [{ id: 1 }, { id: 2 }] } } });

      const stopPolling = startNotificationPolling(onNewNotifications, 5000);

      await flushPendingPromises();

      intervalCallback();
      await flushPendingPromises();

      expect(onNewNotifications).toHaveBeenCalledWith({ items: [{ id: 1 }, { id: 2 }] });

      stopPolling();
    });

    it('logs polling errors without throwing', async () => {
      const pollingError = new Error('poll failed');
      api.get.mockRejectedValue(pollingError);

      const stopPolling = startNotificationPolling(vi.fn(), 5000);

      await flushPendingPromises();

      expect(console.error).toHaveBeenCalledWith('Error fetching notifications:', pollingError);
      expect(console.error).toHaveBeenCalledWith('Error polling notifications:', pollingError);

      stopPolling();
    });
  });
});
