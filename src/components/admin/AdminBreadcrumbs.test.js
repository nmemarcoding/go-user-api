import { render, screen } from '@testing-library/react';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useLocation: () => ({ pathname: '/admin' }),
}));

import AdminBreadcrumbs from './AdminBreadcrumbs';

describe('AdminBreadcrumbs', () => {
  it('renders the admin breadcrumb trail for the dashboard', () => {
    render(<AdminBreadcrumbs />);

    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
