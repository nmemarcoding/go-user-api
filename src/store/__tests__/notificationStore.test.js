import { act, renderHook } from '@testing-library/react';
import useNotificationStore from '../notificationStore';
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
} from '../../services/notifications';

vi.mock('../../services/notifications');

const createDeferred = () => {
  let resolve;
  let reject;

  const promise = new Promise((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
};

const resetStore = () => {
  useNotificationStore.setState({
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    hasMore: true,
  });
};

describe('notificationStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('initializes with the expected state and actions', () => {
    const { result } = renderHook(() => useNotificationStore());

    expect(result.current.notifications).toEqual([]);
    expect(result.current.unreadCount).toBe(0);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.hasMore).toBe(true);

    expect(typeof result.current.fetchNotifications).toBe('function');
    expect(typeof result.current.markNotificationAsRead).toBe('function');
    expect(typeof result.current.markAllNotificationsAsRead).toBe('function');
    expect(typeof result.current.removeNotification).toBe('function');
    expect(typeof result.current.clearError).toBe('function');
    expect(typeof result.current.loadMore).toBe('function');
  });

  it('sets loading state before fetchNotifications resolves', async () => {
    const deferred = createDeferred();
    getNotifications.mockReturnValueOnce(deferred.promise);
    const { result } = renderHook(() => useNotificationStore());

    act(() => {
      result.current.fetchNotifications();
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      deferred.resolve({
        items: [{ id: 1, read_at: null }],
        total: 1,
        page: 1,
        per_page: 10,
        total_pages: 1,
      });
      await deferred.promise;
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.notifications).toHaveLength(1);
    expect(result.current.unreadCount).toBe(1);
  });

  it('fetchNotifications replaces the list on page 1', async () => {
    getNotifications.mockResolvedValueOnce({
      items: [
        { id: 1, read_at: null },
        { id: 2, read_at: '2026-04-26T10:00:00.000Z' },
      ],
      total: 2,
      page: 1,
      per_page: 10,
      total_pages: 2,
    });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.fetchNotifications(1);
    });

    expect(getNotifications).toHaveBeenCalledWith(1, 10);
    expect(result.current.notifications).toEqual([
      { id: 1, read_at: null },
      { id: 2, read_at: '2026-04-26T10:00:00.000Z' },
    ]);
    expect(result.current.unreadCount).toBe(1);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(2);
    expect(result.current.hasMore).toBe(true);
  });

  it('fetchNotifications appends results on later pages', async () => {
    useNotificationStore.setState({
      notifications: [{ id: 1, read_at: null }],
      unreadCount: 1,
      currentPage: 1,
      totalPages: 3,
      hasMore: true,
    });

    getNotifications.mockResolvedValueOnce({
      items: [
        { id: 2, read_at: null },
        { id: 3, read_at: '2026-04-26T10:00:00.000Z' },
      ],
      total: 3,
      page: 2,
      per_page: 10,
      total_pages: 3,
    });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.fetchNotifications(2);
    });

    expect(result.current.notifications).toEqual([
      { id: 1, read_at: null },
      { id: 2, read_at: null },
      { id: 3, read_at: '2026-04-26T10:00:00.000Z' },
    ]);
    expect(result.current.unreadCount).toBe(2);
    expect(result.current.currentPage).toBe(2);
    expect(result.current.hasMore).toBe(true);
  });

  it('markNotificationAsRead updates the local list and unread count', async () => {
    useNotificationStore.setState({
      notifications: [
        { id: 1, read_at: null, title: 'A' },
        { id: 2, read_at: null, title: 'B' },
      ],
      unreadCount: 2,
    });
    markAsRead.mockResolvedValueOnce({ id: 1, read_at: '2026-04-26T10:15:00.000Z', title: 'A' });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.markNotificationAsRead(1);
    });

    expect(markAsRead).toHaveBeenCalledWith(1);
    expect(result.current.notifications[0]).toMatchObject({
      id: 1,
      read_at: '2026-04-26T10:15:00.000Z',
      title: 'A',
    });
    expect(result.current.unreadCount).toBe(1);
  });

  it('markAllNotificationsAsRead marks every notification as read', async () => {
    useNotificationStore.setState({
      notifications: [
        { id: 1, read_at: null },
        { id: 2, read_at: null },
      ],
      unreadCount: 2,
    });
    markAllAsRead.mockResolvedValueOnce({ updated_count: 2 });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.markAllNotificationsAsRead();
    });

    expect(markAllAsRead).toHaveBeenCalled();
    expect(result.current.unreadCount).toBe(0);
    expect(result.current.notifications.every((item) => item.is_read)).toBe(true);
    expect(result.current.notifications.every((item) => item.read_at)).toBe(true);
  });

  it('removeNotification removes the item and recalculates unread count', async () => {
    useNotificationStore.setState({
      notifications: [
        { id: 1, read_at: null },
        { id: 2, read_at: '2026-04-26T10:00:00.000Z' },
        { id: 3, read_at: null },
      ],
      unreadCount: 2,
    });
    deleteNotification.mockResolvedValueOnce({ id: 2 });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.removeNotification(2);
    });

    expect(deleteNotification).toHaveBeenCalledWith(2);
    expect(result.current.notifications).toEqual([
      { id: 1, read_at: null },
      { id: 3, read_at: null },
    ]);
    expect(result.current.unreadCount).toBe(2);
  });

  it('clearError resets the error field', () => {
    useNotificationStore.setState({ error: 'boom' });
    const { result } = renderHook(() => useNotificationStore());

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it('loadMore requests the next page when more data exists', async () => {
    useNotificationStore.setState({
      notifications: [{ id: 1, read_at: null }],
      unreadCount: 1,
      currentPage: 1,
      totalPages: 2,
      hasMore: true,
    });

    getNotifications.mockResolvedValueOnce({
      items: [{ id: 2, read_at: null }],
      total: 2,
      page: 2,
      per_page: 10,
      total_pages: 2,
    });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.loadMore();
    });

    expect(getNotifications).toHaveBeenCalledWith(2, 10);
    expect(result.current.currentPage).toBe(2);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.notifications).toHaveLength(2);
  });

  it('sets an error when the API call fails', async () => {
    getNotifications.mockRejectedValueOnce(new Error('network down'));
    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.fetchNotifications(1);
    });

    expect(result.current.error).toBe('network down');
    expect(result.current.isLoading).toBe(false);
  });

  it('uses the fallback fetch error message when no error message is provided', async () => {
    getNotifications.mockRejectedValueOnce({});
    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.fetchNotifications(1);
    });

    expect(result.current.error).toBe('Failed to fetch notifications');
  });

  it('uses the fallback mark-as-read error message when no error message is provided', async () => {
    useNotificationStore.setState({
      notifications: [{ id: 1, read_at: null }],
      unreadCount: 1,
    });
    markAsRead.mockRejectedValueOnce({});

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.markNotificationAsRead(1);
    });

    expect(result.current.error).toBe('Failed to update notification');
  });

  it('uses the fallback mark-all error message when no error message is provided', async () => {
    markAllAsRead.mockRejectedValueOnce({});
    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.markAllNotificationsAsRead();
    });

    expect(result.current.error).toBe('Failed to update notifications');
  });

  it('uses the fallback remove error message when no error message is provided', async () => {
    deleteNotification.mockRejectedValueOnce({});
    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      await result.current.removeNotification(1);
    });

    expect(result.current.error).toBe('Failed to remove notification');
  });

  it('loadMore returns the current list when there are no more pages', async () => {
    useNotificationStore.setState({
      notifications: [{ id: 1, read_at: null }],
      currentPage: 1,
      totalPages: 1,
      hasMore: false,
    });

    const { result } = renderHook(() => useNotificationStore());

    await act(async () => {
      const notifications = await result.current.loadMore();
      expect(notifications).toEqual([{ id: 1, read_at: null }]);
    });

    expect(getNotifications).not.toHaveBeenCalled();
  });
});
