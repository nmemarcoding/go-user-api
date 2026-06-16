import { fireEvent, render, screen } from '@testing-library/react';
import RouteErrorBoundary from './RouteErrorBoundary';

const Boom = () => {
  throw new Error('render failed');
};

describe('RouteErrorBoundary', () => {
  let errorSpy;
  let reloadSpy;
  const originalLocation = window.location;

  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', { configurable: true, writable: true, value: { reload: reloadSpy } });
  });

  afterEach(() => {
    errorSpy.mockRestore();
    Object.defineProperty(window, 'location', { configurable: true, writable: true, value: originalLocation });
  });

  it('renders children when there is no error', () => {
    render(
      <RouteErrorBoundary>
        <div>Happy child</div>
      </RouteErrorBoundary>
    );
    expect(screen.getByText('Happy child')).toBeInTheDocument();
  });

  it('renders the fallback and reloads on error', () => {
    render(
      <RouteErrorBoundary>
        <Boom />
      </RouteErrorBoundary>
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reload app/i }));
    expect(reloadSpy).toHaveBeenCalled();
  });
});
