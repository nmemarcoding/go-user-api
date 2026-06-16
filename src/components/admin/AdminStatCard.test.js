import { render, screen } from '@testing-library/react';
import AdminStatCard from './AdminStatCard';

describe('AdminStatCard', () => {
  it('renders the metric label, value, and subtitle', () => {
    render(<AdminStatCard label="Total users" value={42} subtitle="All accounts" />);

    expect(screen.getByText('Total users')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('All accounts')).toBeInTheDocument();
  });

  it('applies tone-specific styling', () => {
    const { container } = render(<AdminStatCard label="Health" value="Good" tone="emerald" />);

    expect(container.querySelector('section')).toHaveClass('from-emerald-50');
  });
});
