import { render, screen } from '@testing-library/react';
import useAuthStore from './store/authStore';
import App from './App';

vi.mock('./routes/AppRoutes', () => ({ default: () => <div>App Routes</div> }));
vi.mock('./components/feedback/ToastContainer', () => ({ default: () => <div>Toasts</div> }));
vi.mock('./services/auth', () => ({ getCurrentUser: vi.fn() }));

describe('App', () => {
  it('shows the full-screen loader while the session is loading', () => {
    // Stub bootstrap so it does not transition the status out of "loading".
    const spy = vi.spyOn(useAuthStore.getState(), 'bootstrapSession').mockResolvedValue(null);
    useAuthStore.setState({ sessionStatus: 'loading' });
    render(<App />);
    expect(screen.getByText(/Restoring your session/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('renders the routes and toasts once the session resolves', () => {
    const bootstrapSpy = vi.spyOn(useAuthStore.getState(), 'bootstrapSession').mockResolvedValue(null);
    useAuthStore.setState({ sessionStatus: 'anonymous' });
    render(<App />);
    expect(screen.getByText('App Routes')).toBeInTheDocument();
    expect(screen.getByText('Toasts')).toBeInTheDocument();
    expect(bootstrapSpy).toHaveBeenCalled();
    bootstrapSpy.mockRestore();
  });
});
