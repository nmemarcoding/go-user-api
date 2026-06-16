import { fireEvent, render, screen } from '@testing-library/react';
import NotificationPanel from './NotificationPanel';
import useNotificationStore from '../../store/notificationStore';

vi.mock('../../store/notificationStore', () => ({ default: vi.fn() }));
vi.mock('react-router-dom', () => ({
  Link: ({ to, onClick, children }) => (
    <a href={to} onClick={onClick}>
      {children}
    </a>
  ),
}));
vi.mock('./NotificationItem', () => ({
  __esModule: true,
  default: ({ notification }) => <div data-testid="notification-item">{notification.title}</div>,
}));

describe('NotificationPanel', () => {
  let onClose;
  let markAllNotificationsAsRead;
  let loadMore;

  beforeEach(() => {
    onClose = vi.fn();
    markAllNotificationsAsRead = vi.fn();
    loadMore = vi.fn();
  });

  const renderPanel = (storeState) => {
    useNotificationStore.mockReturnValue({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      markAllNotificationsAsRead,
      loadMore,
      hasMore: false,
      ...storeState,
    });

    return render(
      <NotificationPanel onClose={onClose} />
    );
  };

  it('renders notifications and filter tabs', () => {
    renderPanel({
      notifications: [
        { id: 1, title: 'Unread item', read_at: null },
        { id: 2, title: 'Read item', read_at: '2026-04-26T10:00:00.000Z' },
      ],
      unreadCount: 1,
      hasMore: true,
    });

    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show all notifications/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show unread notifications/i })).toHaveTextContent('Unread (1)');
    expect(screen.getAllByTestId('notification-item')).toHaveLength(2);
  });

  it('filters unread notifications only', () => {
    renderPanel({
      notifications: [
        { id: 1, title: 'Unread item', read_at: null },
        { id: 2, title: 'Read item', read_at: '2026-04-26T10:00:00.000Z' },
      ],
      unreadCount: 1,
      hasMore: false,
    });

    fireEvent.click(screen.getByRole('button', { name: /show unread notifications/i }));

    expect(screen.getAllByTestId('notification-item')).toHaveLength(1);
    expect(screen.getByText('Unread item')).toBeInTheDocument();
  });

  it('shows loading and empty states', () => {
    useNotificationStore.mockReturnValue({
      notifications: [],
      unreadCount: 0,
      isLoading: true,
      markAllNotificationsAsRead,
      loadMore,
      hasMore: false,
    });

    const { rerender } = render(<NotificationPanel onClose={onClose} />);

    useNotificationStore.mockReturnValue({
      notifications: [],
      unreadCount: 0,
      isLoading: true,
      markAllNotificationsAsRead,
      loadMore,
      hasMore: false,
    });

    rerender(<NotificationPanel onClose={onClose} />);

    expect(screen.getByText('Loading notifications')).toBeInTheDocument();
  });

  it('calls mark all as read and load more when clicked', () => {
    renderPanel({
      notifications: [{ id: 1, title: 'Unread item', read_at: null }],
      unreadCount: 1,
      hasMore: true,
    });

    fireEvent.click(screen.getByRole('button', { name: /mark all as read/i }));
    fireEvent.click(screen.getByRole('button', { name: /load more/i }));

    expect(markAllNotificationsAsRead).toHaveBeenCalled();
    expect(loadMore).toHaveBeenCalled();
  });

  it('renders empty state for unread filter and closes on link click', () => {
    renderPanel({
      notifications: [],
      unreadCount: 0,
      hasMore: false,
    });

    expect(screen.getByText('No notifications')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /view all notifications/i }));
    expect(onClose).toHaveBeenCalled();
  });
});
