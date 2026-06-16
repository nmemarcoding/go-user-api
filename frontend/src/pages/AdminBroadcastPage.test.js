import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../services/adminService', () => ({
  getAdminUsers: vi.fn(),
}));

import { getAdminUsers } from '../services/adminService';
import useAdminStore from '../store/adminStore';
import AdminBroadcastPage from './AdminBroadcastPage';

const makeStore = (overrides = {}) => {
  const createAdminNotification = vi.fn().mockResolvedValue({
    notification: { id: 55, title: 'Session reminder', body: 'Workout in 15 minutes' },
  });

  return {
    broadcastLoading: false,
    broadcastError: null,
    createAdminNotification,
    ...overrides,
  };
};

describe('AdminBroadcastPage integration', () => {
  let store;

  beforeEach(() => {
    vi.clearAllMocks();
    store = makeStore();
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
  });

  it('loads the empty composer state with send disabled', () => {
    render(<AdminBroadcastPage />);

    expect(screen.getByText('Broadcast Notification')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeDisabled();
    expect(screen.getByText('All users')).toBeInTheDocument();
  });

  it('reveals the user search when the specific recipient mode is selected', () => {
    render(<AdminBroadcastPage />);

    fireEvent.click(screen.getByLabelText('Send to specific users'));

    expect(screen.getByLabelText('Search Users')).toBeInTheDocument();
  });

  it('updates the type and priority fields and shows the draft in the preview modal', () => {
    render(<AdminBroadcastPage />);

    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'alert' } });
    fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'high' } });
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'System update' } });
    fireEvent.change(screen.getByLabelText('Body'), { target: { value: 'A new plan is available.' } });

    fireEvent.click(screen.getByRole('button', { name: /preview/i }));
    const dialog = screen.getByRole('dialog', { name: /preview/i });

    expect(within(dialog).getByText('alert')).toBeInTheDocument();
    expect(within(dialog).getByText('System update')).toBeInTheDocument();
    expect(within(dialog).getByText('A new plan is available.')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /close/i }));
    expect(screen.queryByRole('dialog', { name: /preview/i })).not.toBeInTheDocument();
  });

  it('shows the specific recipient count in the summary after selecting a user', async () => {
    getAdminUsers.mockResolvedValue({
      users: [{ id: 12, name: 'Ava Stone', email: 'ava@example.com' }],
    });

    render(<AdminBroadcastPage />);

    fireEvent.click(screen.getByLabelText('Send to specific users'));
    fireEvent.change(screen.getByLabelText('Search Users'), { target: { value: 'ava' } });

    const result = await screen.findByText('ava@example.com');
    fireEvent.click(within(result.closest('label')).getByRole('checkbox'));

    expect(screen.getByText('1 selected user(s)')).toBeInTheDocument();
  });

  it('opens the confirmation dialog and sends the broadcast successfully', async () => {
    render(<AdminBroadcastPage />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Workout reminder' } });
    fireEvent.change(screen.getByLabelText('Body'), { target: { value: 'Time for today\'s session.' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    const confirmDialog = await screen.findByRole('dialog', { name: /send notification now/i });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /^send$/i }));

    await waitFor(() => {
      expect(store.createAdminNotification).toHaveBeenCalledWith({
        targetUsers: 'all',
        type: 'announcement',
        title: 'Workout reminder',
        body: 'Time for today\'s session.',
        priority: 'medium',
      });
      expect(screen.getByText('Workout reminder')).toBeInTheDocument();
      expect(screen.getByText('Time for today\'s session.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send/i })).toBeDisabled();
      expect(screen.queryByRole('dialog', { name: /send notification now/i })).not.toBeInTheDocument();
    });
  });

  it('shows the broadcast error alert when the store reports a failure', () => {
    store = makeStore({ broadcastError: 'Broadcast failed' });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminBroadcastPage />);

    expect(screen.getByRole('alert')).toHaveTextContent('Broadcast failed');
  });
});
