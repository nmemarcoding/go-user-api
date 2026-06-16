import { act, render, screen, within } from '@testing-library/react';
import useAuthStore from '../../store/authStore';

vi.mock('react-router-dom', () => ({
  NavLink: ({ to, children, className, end, ...props }) => {
    const resolvedClassName = typeof className === 'function' ? className({ isActive: false }) : className;

    return (
      <a href={to} className={resolvedClassName} {...props}>
        {children}
      </a>
    );
  },
}));

import AdminSidebar from './AdminSidebar';

describe('AdminSidebar', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: { email: 'admin@yahoo.com', role: 'admin' },
    });
  });

  afterEach(() => {
    act(() => {
      useAuthStore.setState({
        user: null,
      });
    });
  });

  it('renders the mobile admin menu with navigation links', () => {
    render(<AdminSidebar isMobileOpen onClose={vi.fn()} onLogoutClick={vi.fn()} />);

    const dialog = screen.getByRole('dialog', { name: /admin menu/i });

    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText('Dashboard')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Logout' })).toBeInTheDocument();
  });
});
