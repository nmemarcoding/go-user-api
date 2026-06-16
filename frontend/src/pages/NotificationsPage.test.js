import { act, fireEvent, render, screen } from '@testing-library/react';
import NotificationsPage from './NotificationsPage';
import useNotificationStore from '../store/notificationStore';

vi.mock('../store/notificationStore', () => ({ default: vi.fn() }));
vi.mock('../components/layout/NotificationItem', () => ({
  __esModule: true,
  default: ({ notification }) => <div data-testid="notification-item">{notification.title}</div>,
}));

describe('NotificationsPage', () => {
  let fetchNotifications;
  let markAllNotificationsAsRead;
  let loadMore;

  beforeEach(() => {
    fetchNotifications = vi.fn().mockResolvedValue(null);
    markAllNotificationsAsRead = vi.fn();
    loadMore = vi.fn();
  });

  const renderPage = (storeState) => {
    useNotificationStore.mockReturnValue({
      notifications: [],
      isLoading: false,
      fetchNotifications,
      markAllNotificationsAsRead,
      unreadCount: 0,
      hasMore: false,
      loadMore,
      ...storeState,
    });

    return render(<NotificationsPage />);
  };

  it('fetches notifications on mount', async () => {
    await act(async () => {
      renderPage({
        notifications: [{ id: 1, title: 'First', read_at: null }],
        unreadCount: 1,
        hasMore: true,
      });
    });

    expect(fetchNotifications).toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.getByText(/you have 1 unread notification/i)).toBeInTheDocument();
  });

  it('shows mark all button only when unread notifications exist', () => {
    renderPage({
      notifications: [{ id: 1, title: 'First', read_at: null }],
      unreadCount: 1,
      hasMore: true,
    });

    expect(screen.getByRole('button', { name: /mark all as read/i })).toBeInTheDocument();
  });

  it('renders loading and empty states', () => {
    const { rerender } = renderPage({ isLoading: true, notifications: [] });

    expect(screen.getByText('Loading notifications')).toBeInTheDocument();

    useNotificationStore.mockReturnValue({
      notifications: [],
      isLoading: false,
      fetchNotifications,
      markAllNotificationsAsRead,
      unreadCount: 0,
      hasMore: false,
      loadMore,
    });

    rerender(<NotificationsPage />);

    expect(screen.getByText('No notifications')).toBeInTheDocument();
  });

  it('renders notifications and load more action', () => {
    renderPage({
      notifications: [
        { id: 1, title: 'First', read_at: null },
        { id: 2, title: 'Second', read_at: '2026-04-26T10:00:00.000Z' },
      ],
      unreadCount: 1,
      hasMore: true,
    });

    expect(screen.getAllByTestId('notification-item')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /load more notifications/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /load more notifications/i }));
    expect(loadMore).toHaveBeenCalled();
  });
});
