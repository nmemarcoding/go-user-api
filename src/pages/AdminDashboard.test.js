import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
  LineChart: ({ children }) => <div data-testid="line-chart">{children}</div>,
  BarChart: ({ children }) => <div data-testid="bar-chart">{children}</div>,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Line: ({ children }) => <div data-testid="line">{children}</div>,
  Bar: ({ children }) => <div data-testid="bar">{children}</div>,
  Cell: ({ fill }) => <div data-testid={`cell-${fill}`} />,
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));
vi.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: vi.fn(),
  },
}));

import api from '../services/api';
import useAdminStore from '../store/adminStore';
import AdminDashboard from './AdminDashboard';

const makeStore = (overrides = {}) => {
  const fetchAdminUsers = vi.fn().mockResolvedValue({
    users: overrides.users || [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalRecords: (overrides.users || []).length,
      perPage: 10,
    },
  });
  const fetchAdminSettings = vi.fn().mockResolvedValue({ settings: [] });

  return {
    users: [],
    usersError: null,
    fetchAdminUsers,
    fetchAdminSettings,
    ...overrides,
  };
};

describe('AdminDashboard page', () => {
  let store;
  const fixedNow = new Date('2026-04-26T12:00:00Z').getTime();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Date, 'now').mockReturnValue(fixedNow);
    store = makeStore({
      users: [
        {
          id: 1,
          name: 'Ava',
          email: 'ava@example.com',
          status: 'active',
          is_active: true,
          created_at: '2026-04-26T08:00:00Z',
        },
        {
          id: 2,
          name: 'Ben',
          email: 'ben@example.com',
          status: 'inactive',
          is_active: false,
          created_at: '2026-04-25T09:00:00Z',
        },
        {
          id: 3,
          name: 'Cara',
          email: 'cara@example.com',
          status: 'active',
          is_active: true,
          created_at: '2026-04-24T09:00:00Z',
        },
      ],
    });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
    api.get.mockResolvedValue({ data: { data: {} } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads dashboard data and displays the summary cards', async () => {
    render(<AdminDashboard />);

    await waitFor(() => {
      expect(store.fetchAdminUsers).toHaveBeenCalledWith(1, { search: '', status: null }, 10);
      expect(store.fetchAdminSettings).toHaveBeenCalled();
      expect(api.get).toHaveBeenCalledWith('/ready');
    });

    expect(screen.getByText('Total users')).toBeInTheDocument();
    expect(screen.getByText('Active users')).toBeInTheDocument();
    expect(screen.getByText('Inactive users')).toBeInTheDocument();
    expect(screen.getByText('New today')).toBeInTheDocument();

    const totalCard = screen.getByText('Total users').closest('section');
    const activeCard = screen.getByText('Active users').closest('section');
    const inactiveCard = screen.getByText('Inactive users').closest('section');
    const newTodayCard = screen.getByText('New today').closest('section');

    expect(within(totalCard).getByText('3')).toBeInTheDocument();
    expect(within(activeCard).getByText('2')).toBeInTheDocument();
    expect(within(inactiveCard).getByText('1')).toBeInTheDocument();
    expect(within(newTodayCard).getByText('0')).toBeInTheDocument();
  });

  it('renders system health after the ready check succeeds', async () => {
    render(<AdminDashboard />);

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/ready'));

    expect(screen.getByText('/ready')).toBeInTheDocument();
    expect(screen.getByText(/last checked:/i)).toBeInTheDocument();
  });

  it('renders both charts when user data is available', async () => {
    render(<AdminDashboard />);

    await waitFor(() => expect(screen.getByTestId('line-chart')).toBeInTheDocument());

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(2);
    expect(screen.getAllByTestId('tooltip')).toHaveLength(2);
  });

  it('shows the recent users table with the latest accounts', async () => {
    render(<AdminDashboard />);

    const recentUsersTable = await screen.findByText('Recent users');
    const card = recentUsersTable.closest('section');
    expect(card).toBeInTheDocument();

    // The card renders both a desktop table and a mobile card list, so scope
    // the assertions to the table to avoid duplicate-element matches.
    const table = within(card).getByRole('table');
    expect(within(table).getByText('Ava')).toBeInTheDocument();
    expect(within(table).getByText('ava@example.com')).toBeInTheDocument();
    expect(within(table).getByText('Ben')).toBeInTheDocument();
    expect(within(table).getByText('Cara')).toBeInTheDocument();
  });

  it('links the quick actions to the admin tools', async () => {
    render(<AdminDashboard />);

    expect(await screen.findByRole('link', { name: /manage users/i })).toHaveAttribute('href', '/admin/users');
    expect(screen.getByRole('link', { name: /view logs/i })).toHaveAttribute('href', '/admin/audit-logs');
    expect(screen.getByRole('link', { name: /settings/i })).toHaveAttribute('href', '/admin/settings');
    expect(screen.getByRole('link', { name: /broadcast/i })).toHaveAttribute('href', '/admin/broadcast');
  });

  it('shows an error alert and retries the users fetch when the dashboard cannot load', async () => {
    store = makeStore({
      users: [],
      usersError: 'Could not load dashboard',
    });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminDashboard />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load dashboard');
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(store.fetchAdminUsers).toHaveBeenCalledTimes(2);
    });
  });
});
