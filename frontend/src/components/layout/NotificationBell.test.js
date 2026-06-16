import { fireEvent, render, screen } from '@testing-library/react';
import NotificationBell from './NotificationBell';
import useNotificationStore from '../../store/notificationStore';
import { startNotificationPolling } from '../../services/notifications';

vi.mock('../../store/notificationStore', () => ({ default: vi.fn() }));
vi.mock('../../services/notifications', () => ({
  startNotificationPolling: vi.fn(),
}));
vi.mock('./NotificationPanel', () => ({
  __esModule: true,
  default: ({ onClose }) => (
    <div data-testid="notification-panel">
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  ),
}));

describe('NotificationBell', () => {
  let fetchNotifications;
  let stopPolling;

  beforeEach(() => {
    fetchNotifications = vi.fn().mockResolvedValue(null);
    stopPolling = vi.fn();
    useNotificationStore.mockReturnValue({
      unreadCount: 3,
      fetchNotifications,
    });
    startNotificationPolling.mockReturnValue(stopPolling);
  });

  it('renders the unread badge and fetches notifications on mount', () => {
    render(<NotificationBell />);

    expect(screen.getByLabelText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(fetchNotifications).toHaveBeenCalled();
    expect(startNotificationPolling).toHaveBeenCalled();
  });

  it('shows 99+ when the unread count is high', () => {
    useNotificationStore.mockReturnValue({
      unreadCount: 120,
      fetchNotifications,
    });

    render(<NotificationBell />);

    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('toggles the panel open and closed', () => {
    render(<NotificationBell />);

    fireEvent.click(screen.getByLabelText('Notifications'));
    expect(screen.getByTestId('notification-panel')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Notifications'));
    expect(screen.queryByTestId('notification-panel')).not.toBeInTheDocument();
  });

  it('closes the panel when clicking outside', () => {
    render(<NotificationBell />);

    fireEvent.click(screen.getByLabelText('Notifications'));
    expect(screen.getByTestId('notification-panel')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByTestId('notification-panel')).not.toBeInTheDocument();
  });

  it('cleans up polling on unmount', () => {
    const { unmount } = render(<NotificationBell />);

    unmount();

    expect(stopPolling).toHaveBeenCalled();
  });
});
