import { render, screen } from '@testing-library/react';
import FullScreenLoader from './FullScreenLoader';

describe('FullScreenLoader', () => {
  it('should render without crashing', () => {
    render(<FullScreenLoader />);
    expect(screen.getByText('Restoring your session and preparing the app')).toBeInTheDocument();
  });

  it('should render Loader component', () => {
    const { container } = render(<FullScreenLoader />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should display correct message', () => {
    render(<FullScreenLoader />);
    const message = screen.getByText('Restoring your session and preparing the app');
    expect(message).toBeInTheDocument();
  });

  it('should render full screen loader', () => {
    const { container } = render(<FullScreenLoader />);
    const loaderContainer = container.querySelector('.min-h-screen');
    expect(loaderContainer).toBeInTheDocument();
  });
});
