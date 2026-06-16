import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const mockNavigate = vi.fn();
const mockParams = { userId: '7' };

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
  useParams: () => mockParams,
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../services/auth', () => ({
  forgotPassword: vi.fn(),
}));

import { forgotPassword } from '../services/auth';
import useAdminStore from '../store/adminStore';
import AdminUserDetailPage from './AdminUserDetailPage';

const createSelectedUser = () => ({
  id: 7,
  name: 'Jordan Smith',
  email: 'jordan@example.com',
  status: 'active',
  is_active: true,
  created_at: '2026-04-20T09:00:00Z',
  last_login_at: '2026-04-25T14:15:00Z',
  bio: 'Loves early sessions.',
});

const createSelectedUserDashboard = () => ({
  total_workouts_completed: 19,
  week_workouts_completed: 3,
  week_workouts_scheduled: 4,
  total_duration_seconds: 72600,
  current_weight: 205,
  current_weight_unit: 'lb',
  last_workout: {
    name: 'Morning Push',
    completed_at: '2026-04-25T16:00:00Z',
    duration_seconds: 3720,
  },
  upcoming_workouts: [{ name: 'Leg Day' }],
  next_workout: { name: 'Leg Day', day_scheduled: 'Friday' },
  week_completed_workouts: [
    { name: 'Push Day', day_scheduled: 'Monday', completed_at: '2026-04-25T16:00:00Z', duration_seconds: 3720 },
    { name: 'Pull Day', day_scheduled: 'Wednesday', completed_at: '2026-04-23T16:00:00Z', duration_seconds: 3480 },
  ],
  current_plan: {
    plan_name: 'Strength 101',
    status: 'active',
    days_per_week: 4,
    schedule: [{ weekday: 'Monday', title: 'Push' }],
  },
});

const makeStore = (overrides = {}) => {
  const selectedUser = createSelectedUser();
  const selectedUserDashboard = createSelectedUserDashboard();
  const fetchAdminUserDetail = vi.fn().mockResolvedValue(selectedUser);
  const fetchAdminUserDashboard = vi.fn().mockResolvedValue(selectedUserDashboard);
  const updateUserStatus = vi.fn().mockResolvedValue({});
  const createAdminNotification = vi.fn().mockResolvedValue({
    notification: { id: 99, title: 'Hello', body: 'Message' },
  });

  return {
    selectedUser,
    selectedUserDashboard,
    selectedUserDashboardLoading: false,
    selectedUserDashboardError: null,
    usersLoading: false,
    usersError: null,
    fetchAdminUserDetail,
    fetchAdminUserDashboard,
    updateUserStatus,
    createAdminNotification,
    ...overrides,
  };
};

describe('AdminUserDetailPage integration', () => {
  let store;

  beforeEach(() => {
    vi.clearAllMocks();
    store = makeStore();
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
    useAdminStore.getState = () => store;
    useAdminStore.setState = vi.fn((updater) => {
      const nextState = typeof updater === 'function' ? updater(store) : updater;
      store = {
        ...store,
        ...nextState,
      };
      useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
      useAdminStore.getState = () => store;
    });
    forgotPassword.mockResolvedValue({});
  });

  it('loads the user from the URL param and shows the profile summary', async () => {
    render(<AdminUserDetailPage />);

    await waitFor(() => {
      expect(store.fetchAdminUserDetail).toHaveBeenCalledWith(7);
    });

    expect(screen.getByRole('heading', { name: 'Jordan Smith' })).toBeInTheDocument();
    expect(screen.getAllByText('jordan@example.com')).toHaveLength(2);
    expect(screen.getByText('Current weight')).toBeInTheDocument();
    expect(screen.getByText('Total workouts')).toBeInTheDocument();

    await waitFor(() => {
      expect(store.fetchAdminUserDashboard).toHaveBeenCalledWith(7);
    });
  });

  it('shows the completed workouts and current plan from the dashboard', () => {
    render(<AdminUserDetailPage />);

    expect(screen.getByText(/Push Day/i)).toBeInTheDocument();
    expect(screen.getByText(/Pull Day/i)).toBeInTheDocument();
    expect(screen.getByText(/Strength 101/i)).toBeInTheDocument();
  });

  it('opens the edit profile modal and closes after saving', async () => {
    render(<AdminUserDetailPage />);

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }));
    const dialog = await screen.findByRole('dialog', { name: /edit profile/i });

    fireEvent.change(within(dialog).getByLabelText('Name'), { target: { value: 'Jordan Updated' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /edit profile/i })).not.toBeInTheDocument();
      expect(useAdminStore.setState).toHaveBeenCalled();
    });
  });

  it('opens the status dialog and submits the new status', async () => {
    render(<AdminUserDetailPage />);

    fireEvent.click(screen.getByRole('button', { name: /change status/i }));
    const dialog = await screen.findByRole('dialog', { name: /change status to active/i });

    fireEvent.change(within(dialog).getByLabelText('Status'), { target: { value: 'suspended' } });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Test review' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /update status/i }));

    await waitFor(() => {
      expect(store.updateUserStatus).toHaveBeenCalledWith(7, 'suspended', 'Test review');
    });
  });

  it('opens the send notification modal and sends the payload', async () => {
    render(<AdminUserDetailPage />);

    fireEvent.click(screen.getByRole('button', { name: /send notification/i }));
    const dialog = await screen.findByRole('dialog', { name: /send notification/i });

    fireEvent.change(within(dialog).getByLabelText('Title'), { target: { value: 'Routine update' } });
    fireEvent.change(within(dialog).getByLabelText('Body'), { target: { value: 'Your next plan is ready.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(store.createAdminNotification).toHaveBeenCalledWith({
        targetUsers: [7],
        type: 'announcement',
        title: 'Routine update',
        body: 'Your next plan is ready.',
      });
      expect(screen.queryByRole('dialog', { name: /send notification/i })).not.toBeInTheDocument();
    });
  });

  it('sends the reset password email from the confirmation dialog', async () => {
    render(<AdminUserDetailPage />);

    fireEvent.click(screen.getByRole('button', { name: /reset password/i }));
    const dialog = await screen.findByRole('dialog', { name: /send password reset email/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /send reset email/i }));

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith({ email: 'jordan@example.com' });
    });
  });
});
