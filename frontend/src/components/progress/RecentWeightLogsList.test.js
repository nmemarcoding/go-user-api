import { render, screen } from '@testing-library/react';
import RecentWeightLogsList from './RecentWeightLogsList';

describe('RecentWeightLogsList', () => {
  it('shows an empty message when there are no logs', () => {
    render(<RecentWeightLogsList items={[]} />);
    expect(screen.getByText('No weight logs yet.')).toBeInTheDocument();
  });

  it('renders each log entry with its note', () => {
    render(
      <RecentWeightLogsList
        items={[{ id: 1, weight_value: 80, weight_unit: 'kg', recorded_on: '2026-06-15', note: 'Morning' }]}
      />
    );
    expect(screen.getByText('Morning')).toBeInTheDocument();
    expect(screen.getAllByText(/kg/).length).toBeGreaterThan(0);
  });
});
