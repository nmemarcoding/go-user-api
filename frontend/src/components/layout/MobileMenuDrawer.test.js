import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import MobileMenuDrawer from './MobileMenuDrawer';

const renderDrawer = (props = {}) =>
  render(
    <MemoryRouter>
      <MobileMenuDrawer isOpen onClose={() => {}} onLogoutClick={() => {}} {...props} />
    </MemoryRouter>
  );

describe('MobileMenuDrawer', () => {
  afterEach(() => useAuthStore.setState({ user: null }));

  it('does not render when closed', () => {
    renderDrawer({ isOpen: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the nav links and closes when a link is tapped', () => {
    useAuthStore.setState({ user: { role: 'member', email: 'm@x.com' } });
    const onClose = vi.fn();
    renderDrawer({ onClose });
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Plans' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('wires the logout action', () => {
    const onLogoutClick = vi.fn();
    renderDrawer({ onLogoutClick });
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onLogoutClick).toHaveBeenCalled();
  });
});
