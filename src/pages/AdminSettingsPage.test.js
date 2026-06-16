import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('../store/adminStore', () => ({ default: vi.fn() }));

import useAdminStore from '../store/adminStore';
import AdminSettingsPage from './AdminSettingsPage';

const makeSettings = () => [
  {
    key: 'email_enabled',
    label: 'Email notifications',
    description: 'Allow the app to send email notifications.',
    type: 'boolean',
    category: 'Notifications',
    value: true,
    updated_at: '2026-04-25T08:00:00Z',
    changed: false,
  },
  {
    key: 'smtp_host',
    label: 'SMTP host',
    description: 'Mail server host.',
    type: 'string',
    category: 'Email',
    value: 'smtp.example.com',
    updated_at: '2026-04-24T08:00:00Z',
    changed: false,
  },
  {
    key: 'daily_user_cap',
    label: 'Daily user cap',
    description: 'Maximum signups per day.',
    type: 'number',
    category: 'Limits',
    value: 100,
    updated_at: '2026-04-23T08:00:00Z',
    changed: false,
  },
];

const makeStore = (overrides = {}) => {
  const fetchAdminSettings = vi.fn().mockResolvedValue({ settings: makeSettings() });
  const updateAdminSetting = vi.fn().mockResolvedValue({
    setting: { key: 'smtp_host', value: 'smtp.changed.com' },
  });
  const resetSettingsChanges = vi.fn();

  return {
    settings: makeSettings(),
    settingsLoading: false,
    settingsError: null,
    fetchAdminSettings,
    updateAdminSetting,
    resetSettingsChanges,
    ...overrides,
  };
};

describe('AdminSettingsPage integration', () => {
  let store;

  beforeEach(() => {
    vi.clearAllMocks();
    store = makeStore();
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));
  });

  it('shows the loading state before settings are available', () => {
    store = makeStore({ settings: [], settingsLoading: true });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminSettingsPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading settings');
  });

  it('groups settings by category and renders each field', async () => {
    render(<AdminSettingsPage />);

    await waitFor(() => {
      expect(store.fetchAdminSettings).toHaveBeenCalled();
    });

    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Limits')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /email notifications/i })).toBeChecked();
    expect(screen.getByRole('textbox', { name: 'SMTP host' })).toHaveValue('smtp.example.com');
    expect(screen.getByRole('spinbutton', { name: 'Daily user cap' })).toHaveValue(100);
  });

  it('marks the settings summary when a field changes', async () => {
    render(<AdminSettingsPage />);

    fireEvent.change(screen.getByRole('textbox', { name: 'SMTP host' }), { target: { value: 'smtp.changed.com' } });

    expect(screen.getByText(/1 setting.*unsaved changes/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save changes/i })).toBeEnabled();
  });

  it('saves changed settings through the store actions', async () => {
    render(<AdminSettingsPage />);

    fireEvent.click(screen.getByRole('checkbox', { name: /email notifications/i }));
    fireEvent.change(screen.getByRole('textbox', { name: 'SMTP host' }), { target: { value: 'smtp.changed.com' } });

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(store.updateAdminSetting).toHaveBeenCalledWith('email_enabled', false);
      expect(store.updateAdminSetting).toHaveBeenCalledWith('smtp_host', 'smtp.changed.com');
      expect(store.fetchAdminSettings).toHaveBeenCalledTimes(2);
      expect(store.resetSettingsChanges).toHaveBeenCalled();
    });
  });

  it('reverts the draft values when cancel is clicked', async () => {
    render(<AdminSettingsPage />);

    fireEvent.change(screen.getByRole('textbox', { name: 'SMTP host' }), { target: { value: 'smtp.changed.com' } });
    expect(screen.getByRole('textbox', { name: 'SMTP host' })).toHaveValue('smtp.changed.com');

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    expect(screen.getByRole('textbox', { name: 'SMTP host' })).toHaveValue('smtp.example.com');
    expect(store.resetSettingsChanges).toHaveBeenCalled();
  });

  it('shows the error alert and retries loading settings', async () => {
    store = makeStore({ settings: [], settingsError: 'Settings failed to load' });
    useAdminStore.mockImplementation((selector) => (typeof selector === 'function' ? selector(store) : store));

    render(<AdminSettingsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Settings failed to load');
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(store.fetchAdminSettings).toHaveBeenCalledTimes(2);
    });
  });
});
