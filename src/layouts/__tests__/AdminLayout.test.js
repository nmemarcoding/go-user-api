import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useLogout from '../../hooks/useLogout';
import AdminLayout from '../AdminLayout';

vi.mock('../../hooks/useLogout');
vi.mock('../../components/admin/AdminBreadcrumbs', () => ({ default: () => <div>Breadcrumbs</div> }));
vi.mock('../../components/admin/AdminSidebar', () => ({
  default: ({ isMobileOpen, onLogoutClick }) => (
    <div>
      <span>Sidebar {isMobileOpen ? 'open' : 'closed'}</span>
      <button type="button" onClick={onLogoutClick}>Sidebar Logout</button>
    </div>
  ),
}));

const mockLogout = vi.fn();

const renderAdmin = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<div>Admin Child</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('AdminLayout', () => {
  beforeEach(() => {
    mockLogout.mockClear();
    useLogout.mockReturnValue(mockLogout);
  });

  it('renders breadcrumbs, sidebar and the routed child', () => {
    renderAdmin();
    expect(screen.getByText('Breadcrumbs')).toBeInTheDocument();
    expect(screen.getByText('Admin Child')).toBeInTheDocument();
    expect(screen.getByText('Sidebar closed')).toBeInTheDocument();
  });

  it('opens the mobile menu via the bottom nav More button', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('button', { name: /more admin options/i }));
    expect(screen.getByText('Sidebar open')).toBeInTheDocument();
  });

  it('logs out from the sidebar logout action', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('button', { name: /sidebar logout/i }));
    expect(mockLogout).toHaveBeenCalled();
  });
});
