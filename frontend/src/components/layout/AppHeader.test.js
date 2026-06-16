import { render, screen } from '@testing-library/react';
import AppHeader from './AppHeader';

let mockLocation = { pathname: '/', search: '' };

vi.mock('react-router-dom', () => ({
  useLocation: () => mockLocation,
}));

vi.mock('./NotificationBell', () => ({
  __esModule: true,
  default: () => <div data-testid="notification-bell" />,
}));

describe('AppHeader', () => {
  it('renders the notifications title and bell on the notifications route', () => {
    mockLocation = { pathname: '/notifications', search: '' };
    render(<AppHeader />);

    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.getByTestId('notification-bell')).toBeInTheDocument();
  });

  it('renders the bell on compact routes', () => {
    mockLocation = { pathname: '/workout', search: '?active=1' };
    render(<AppHeader />);

    expect(screen.getByTestId('notification-bell')).toBeInTheDocument();
  });
});
