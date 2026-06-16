import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import EmptyState from './EmptyState';

describe('EmptyState', () => {
  it('exposes a polite live region and action button', () => {
    const onAction = vi.fn();

    render(<EmptyState title="Nothing here" message="Add some data." actionLabel="Retry" onAction={onAction} />);

    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Add some data.')).toBeInTheDocument();
    expect(screen.getByText('Nothing here').closest('[aria-live="polite"]')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
