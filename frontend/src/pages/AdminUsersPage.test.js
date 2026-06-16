import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));

import useAdminStore from '../store/adminStore';
import AdminUsersPage from './AdminUsersPage';

const makeUsers = () => [
  {
    id: 1,
    name: 'Charlie',
    email: 'charlie@example.com',
    status: 'active',
    is_active: true,
    created_at: '2026-04-26T09:00:00Z',
    last_login_at: '2026-04-26T08:00:00Z',
  },
  {
    id: 2,
    name: 'Alice',
    email: 'alice@example.com',
    status: 'inactive',
    is_active: false,
    created_at: '2026-04-25T09:00:00Z',
    last_login_at: '2026-04-25T12:00:00Z',
  },
  {
    id: 3,
    name: 'Bob',
    email: 'bob@example.com',
    status: 'suspended',
    is_active: false,
    created_at: '2026-04-24T09:00:00Z',
    last_login_at: '2026-04-24T07:00:00Z',
  },
];

const makeStore = (overrides = {}) => {
  const fetchAdminUsers = vi.fn().mockResolvedValue({
    users: makeUsers(),
    pagination: {
      currentPage: 1,
      totalPages: 3,
      totalRecords: 30,
      perPage: 20,
    },
  });
  const updateUserStatus = vi.fn().mockResolvedValue({});
  const setUsersFilter = vi.fn();

  return {
    users: makeUsers(),
    usersLoading: false,
    usersError: null,
    usersPagination: {
      currentPage: 1,
      totalPages: 3,
      totalRecords: 30,
      perPage: 20,
    },
    usersFilters: {
      status: null,
      search: '',
    },
    fetchAdminUsers,
    updateUserStatus,
    setUsersFilter,
    ...overrides,
  };
};

describe('AdminUsersPage integration', () => {
  let store;

  beforeEach(() => {
    vi.clearAllMocks();
    store = makeStore();
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the loading state before users are available', () => {
    store = makeStore({ users: [], usersLoading: true });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminUsersPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading users');
  });

  it('loads users on mount and renders the table and cards', async () => {
    render(<AdminUsersPage />);

    await waitFor(() => {
      expect(store.fetchAdminUsers).toHaveBeenCalledWith(1, store.usersFilters, 20);
    });

    expect(screen.getByText('User Management')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Charlie')).toBeInTheDocument();
    expect(within(table).getByText('Alice')).toBeInTheDocument();
    expect(within(table).getByText('Bob')).toBeInTheDocument();
    expect(within(table).getAllByRole('row')).toHaveLength(4);
  });

  it('debounces search and pushes the new search term into the store', async () => {
    vi.useFakeTimers();

    render(<AdminUsersPage />);

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'john' } });

    await act(async () => {
      vi.advanceTimersByTime(301);
    });

    expect(store.setUsersFilter).toHaveBeenCalledWith('search', 'john');
    vi.useRealTimers();
  });

  it('updates the status filter through the store action', async () => {
    render(<AdminUsersPage />);

    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'active' } });

    await waitFor(() => {
      expect(store.setUsersFilter).toHaveBeenCalledWith('status', 'active');
    });
  });

  it('sorts rows when the sort select changes', async () => {
    render(<AdminUsersPage />);

    const table = screen.getByRole('table');
    const rowsBefore = within(table).getAllByRole('row').slice(1);
    expect(rowsBefore[0]).toHaveTextContent('Charlie');

    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'name' } });

    const rowsAfter = within(table).getAllByRole('row').slice(1);
    expect(rowsAfter[0]).toHaveTextContent('Alice');
    expect(rowsAfter[1]).toHaveTextContent('Bob');
    expect(rowsAfter[2]).toHaveTextContent('Charlie');
  });

  it('paginates to the next page', async () => {
    render(<AdminUsersPage />);

    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    expect(store.fetchAdminUsers).toHaveBeenCalledWith(2, store.usersFilters, 20);
  });

  it('paginates back to the previous page when the current page is greater than one', async () => {
    store = makeStore({
      usersPagination: {
        currentPage: 2,
        totalPages: 3,
        totalRecords: 30,
        perPage: 20,
      },
    });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminUsersPage />);

    fireEvent.click(screen.getByRole('button', { name: /previous/i }));

    expect(store.fetchAdminUsers).toHaveBeenCalledWith(1, store.usersFilters, 20);
  });

  it('shows batch actions for selected users and updates their status', async () => {
    render(<AdminUsersPage />);

    const table = screen.getByRole('table');
    const checkboxes = within(table).getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    expect(screen.getByText('2 selected')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /mark active/i }));

    await waitFor(() => {
      expect(store.updateUserStatus).toHaveBeenCalledWith(1, 'active');
      expect(store.updateUserStatus).toHaveBeenCalledWith(2, 'active');
    });
  });

  it('navigates to the user detail page and updates a single user status from the dialog', async () => {
    render(<AdminUsersPage />);

    const table = screen.getByRole('table');
    const viewButtons = within(table).getAllByRole('button', { name: /view/i });
    fireEvent.click(viewButtons[0]);
    expect(mockNavigate).toHaveBeenCalledWith('/admin/users/1');

    const disableButtons = within(table).getAllByRole('button', { name: /disable/i });
    fireEvent.click(disableButtons[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/set charlie to inactive/i)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /set inactive/i }));

    await waitFor(() => {
      expect(store.updateUserStatus).toHaveBeenCalledWith(1, 'inactive');
    });
  });

  it('shows the error alert and retries the load when fetching users fails', async () => {
    store = makeStore({ users: [], usersError: 'Users failed to load' });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminUsersPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Users failed to load');
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(store.fetchAdminUsers).toHaveBeenCalledTimes(2);
    });
  });
});
