import { fireEvent, render, screen } from '@testing-library/react';
import RemoteImage from './RemoteImage';

describe('RemoteImage', () => {
  it('renders an image with the resolved src and alt', () => {
    render(<RemoteImage src="https://example.com/a.jpg" alt="Bench" />);
    const img = screen.getByRole('img', { name: 'Bench' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('renders nothing when there is no source', () => {
    const { container } = render(<RemoteImage src="" alt="none" />);
    expect(container.querySelector('img')).toBeNull();
  });

  it('falls back to the next candidate on error without crashing', () => {
    render(<RemoteImage src="https://example.com/a.jpg" alt="Bench" />);
    const img = screen.getByRole('img', { name: 'Bench' });
    fireEvent.error(img);
    expect(screen.getByRole('img', { name: 'Bench' })).toBeInTheDocument();
  });
});
