import { fireEvent, render, screen } from '@testing-library/react';
import NotificationItem from './NotificationItem';
import useNotificationStore from '../../store/notificationStore';

vi.mock('../../store/notificationStore', () => ({ default: vi.fn() }));

describe('NotificationItem', () => {
  let markNotificationAsRead;
  let removeNotification;

  beforeEach(() => {
    markNotificationAsRead = vi.fn();
    removeNotification = vi.fn();
    useNotificationStore.mockReturnValue({
      markNotificationAsRead,
      removeNotification,
    });
  });

  it('renders the notification content and unread styling', () => {
    const { container } = render(
      <NotificationItem
        notification={{
          id: 1,
          type: 'workout_completed',
          title: 'Workout complete',
          body: 'You finished today’s workout.',
          read_at: null,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        }}
      />
    );

    expect(screen.getByText('Workout complete')).toBeInTheDocument();
    expect(screen.getByText('You finished today’s workout.')).toBeInTheDocument();
    expect(screen.getByText(/2 hours ago/i)).toBeInTheDocument();
    expect(screen.getByText('🏋️')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-brand-50');
  });

  it('marks unread notifications as read on click', () => {
    render(
      <NotificationItem
        notification={{
          id: 2,
          title: 'Goal achieved',
          body: 'Nice work.',
          read_at: null,
          created_at: new Date().toISOString(),
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /notification: goal achieved/i }));

    expect(markNotificationAsRead).toHaveBeenCalledWith(2);
  });

  it('does not mark read notifications again when clicked', () => {
    render(
      <NotificationItem
        notification={{
          id: 3,
          title: 'Already read',
          body: 'This is already handled.',
          read_at: '2026-04-26T10:00:00.000Z',
          created_at: new Date().toISOString(),
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /notification: already read/i }));

    expect(markNotificationAsRead).not.toHaveBeenCalled();
  });

  it('deletes the notification without triggering mark as read', () => {
    render(
      <NotificationItem
        notification={{
          id: 4,
          title: 'Delete me',
          body: 'Please remove.',
          read_at: null,
          created_at: new Date().toISOString(),
        }}
      />
    );

    fireEvent.click(screen.getByLabelText('Delete notification'));

    expect(removeNotification).toHaveBeenCalledWith(4);
    expect(markNotificationAsRead).not.toHaveBeenCalled();
  });

  it('supports keyboard activation', () => {
    render(
      <NotificationItem
        notification={{
          id: 5,
          title: 'Keyboard',
          body: 'Use enter to open.',
          read_at: null,
          created_at: new Date().toISOString(),
        }}
      />
    );

    fireEvent.keyDown(screen.getByRole('button', { name: /notification: keyboard/i }), {
      key: 'Enter',
      code: 'Enter',
    });

    expect(markNotificationAsRead).toHaveBeenCalledWith(5);
  });
});
