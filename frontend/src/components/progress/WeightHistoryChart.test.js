import { render, screen } from '@testing-library/react';
import WeightHistoryChart from './WeightHistoryChart';

describe('WeightHistoryChart', () => {
  it('shows an empty state with fewer than two points', () => {
    render(<WeightHistoryChart data={[{ label: 'Jun 1', weight: 80 }]} />);
    expect(screen.getByText('Not enough weight history yet')).toBeInTheDocument();
  });

  it('renders the chart container when there is enough data', () => {
    const { container } = render(
      <WeightHistoryChart data={[{ label: 'Jun 1', weight: 80 }, { label: 'Jun 2', weight: 79 }]} unit="kg" />
    );
    expect(container.querySelector('.h-72')).toBeInTheDocument();
  });
});
