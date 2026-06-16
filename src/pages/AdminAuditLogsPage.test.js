import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const makeLogs = () => [
  {
    id: 1,
    action: 'user_status_changed',
    action_label: 'User Status Changed',
    entity_type: 'user',
    entity_id: 12,
    user_id: 7,
    created_at: '2026-04-25T10:00:00Z',
    details: {
      before: 'active',
      after: 'inactive',
    },
  },
  {
    id: 2,
    action: 'setting_updated',
    action_label: 'Setting Updated',
    entity_type: 'setting',
    entity_id: 8,
    user_id: null,
    created_at: '2026-04-24T09:30:00Z',
    details: 'Email template updated',
  },
];

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));

import useAdminStore from '../store/adminStore';
import AdminAuditLogsPage from './AdminAuditLogsPage';

const makeStore = (overrides = {}) => {
  const fetchAdminAuditLogs = vi.fn().mockResolvedValue({
    logs: makeLogs(),
    pagination: {
      currentPage: 1,
      totalPages: 2,
      totalRecords: 2,
      perPage: 50,
    },
  });
  const setAuditLogsFilter = vi.fn();

  return {
    auditLogs: makeLogs(),
    auditLogsLoading: false,
    auditLogsError: null,
    auditLogsPagination: {
      currentPage: 1,
      totalPages: 2,
      totalRecords: 2,
      perPage: 50,
    },
    auditLogsFilters: {
      action: null,
      userId: null,
      entityType: null,
      dateFrom: null,
      dateTo: null,
    },
    fetchAdminAuditLogs,
    setAuditLogsFilter,
    ...overrides,
  };
};

describe('AdminAuditLogsPage integration', () => {
  let store;
  let createObjectURLMock;
  let revokeObjectURLMock;
  let anchorClickSpy;
  let originalCreateObjectURL;
  let originalRevokeObjectURL;

  beforeEach(() => {
    vi.clearAllMocks();
    store = makeStore();
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    createObjectURLMock = vi.fn().mockReturnValue('blob:admin-audit-logs');
    revokeObjectURLMock = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURLMock,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURLMock,
    });
    anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: originalCreateObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: originalRevokeObjectURL,
    });
    anchorClickSpy.mockRestore();
  });

  it('shows the loading state before logs are available', () => {
    store = makeStore({ auditLogs: [], auditLogsLoading: true });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminAuditLogsPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading audit logs');
  });

  it('loads audit logs on mount and renders the table', async () => {
    render(<AdminAuditLogsPage />);

    await waitFor(() => {
      expect(store.fetchAdminAuditLogs).toHaveBeenCalledWith(1, store.auditLogsFilters);
    });

    // The page renders both a desktop table and a mobile card list, so scope
    // the row assertions to the table to avoid duplicate-element matches.
    const table = screen.getByRole('table');
    expect(within(table).getByText('User Status Changed')).toBeInTheDocument();
    expect(within(table).getByText('Setting Updated')).toBeInTheDocument();
    expect(table).toBeInTheDocument();
  });

  it('pushes action filters to the store', async () => {
    render(<AdminAuditLogsPage />);

    fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'user_status_changed' } });

    await waitFor(() => {
      expect(store.setAuditLogsFilter).toHaveBeenCalledWith('action', 'user_status_changed');
    });
  });

  it('pushes user and date filters to the store', async () => {
    render(<AdminAuditLogsPage />);

    fireEvent.change(screen.getByLabelText('User ID'), { target: { value: '7' } });
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-04-24' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-04-25' } });

    await waitFor(() => {
      expect(store.setAuditLogsFilter).toHaveBeenCalledWith('userId', 7);
      expect(store.setAuditLogsFilter).toHaveBeenCalledWith('dateFrom', '2026-04-24');
      expect(store.setAuditLogsFilter).toHaveBeenCalledWith('dateTo', '2026-04-25');
    });
  });

  it('opens a log detail modal when View is clicked', async () => {
    render(<AdminAuditLogsPage />);

    fireEvent.click(screen.getAllByRole('button', { name: /view/i })[0]);

    const dialog = await screen.findByRole('dialog', { name: /log details/i });
    expect(within(dialog).getByText(/user_status_changed/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/user #12/i)).toBeInTheDocument();
  });

  it('exports the filtered logs as CSV', async () => {
    render(<AdminAuditLogsPage />);

    fireEvent.click(screen.getAllByRole('button', { name: /export csv/i })[0]);

    await waitFor(() => {
      expect(createObjectURLMock).toHaveBeenCalled();
      expect(anchorClickSpy).toHaveBeenCalled();
      expect(revokeObjectURLMock).toHaveBeenCalled();
    });
  });

  it('shows the error alert and retries the load when audit logs fail', async () => {
    store = makeStore({ auditLogs: [], auditLogsError: 'Audit logs failed' });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminAuditLogsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Audit logs failed');
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(store.fetchAdminAuditLogs).toHaveBeenCalledTimes(2);
    });
  });
});
