import { render, screen } from '@testing-library/react';
import Toast from './Toast';

describe('Toast', () => {
  it('renders title and message inside a live region', () => {
    render(<Toast tone="success" title="Saved" message="All good" />);
    const region = screen.getByRole('status');
    expect(region).toHaveTextContent('Saved');
    expect(region).toHaveTextContent('All good');
    expect(region).toHaveAttribute('aria-live', 'polite');
  });

  it('applies the error tone classes', () => {
    render(<Toast tone="error" title="Oops" />);
    expect(screen.getByRole('status').className).toMatch(/red/);
  });
});
