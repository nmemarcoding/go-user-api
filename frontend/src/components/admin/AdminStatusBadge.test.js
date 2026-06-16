import { render, screen } from '@testing-library/react';
import AdminStatusBadge from './AdminStatusBadge';

describe('AdminStatusBadge', () => {
  it('renders the provided status label', () => {
    render(<AdminStatusBadge status="healthy">healthy</AdminStatusBadge>);

    expect(screen.getByText('healthy')).toBeInTheDocument();
  });

  it('falls back to the normalized tone when no children are provided', () => {
    render(<AdminStatusBadge status="warning" />);

    expect(screen.getByText('warning')).toBeInTheDocument();
  });
});
