import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import AppLayout from '../AppLayout';

// Isolate the layout from its data-fetching chrome.
vi.mock('../../components/layout/AppHeader', () => ({ default: () => <div>AppHeader</div> }));
vi.mock('../../components/layout/BottomNav', () => ({ default: () => <div>BottomNav</div> }));
vi.mock('../../components/layout/DesktopSidebar', () => ({
  default: ({ onLogoutClick }) => (
    <button type="button" onClick={onLogoutClick}>Sidebar Logout</button>
  ),
}));

describe('AppLayout', () => {
  it('renders the chrome and the routed child', () => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/home" element={<div>Home Child</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('AppHeader')).toBeInTheDocument();
    expect(screen.getByText('BottomNav')).toBeInTheDocument();
    expect(screen.getByText('Home Child')).toBeInTheDocument();
  });

  it('clears the session and navigates to login on logout', () => {
    const clearSpy = vi.spyOn(useAuthStore.getState(), 'clearSession').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/home" element={<div>Home Child</div>} />
          </Route>
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sidebar Logout' }));

    expect(clearSpy).toHaveBeenCalled();
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    clearSpy.mockRestore();
  });
});
