import { fireEvent, render, screen } from '@testing-library/react';
import AdminPlanDaysList from './AdminPlanDaysList';

describe('AdminPlanDaysList', () => {
  it('shows a loading message', () => {
    render(<AdminPlanDaysList loading days={[]} />);
    expect(screen.getByText('Loading plan days...')).toBeInTheDocument();
  });

  it('shows an empty message when there are no days', () => {
    render(<AdminPlanDaysList days={[]} />);
    expect(screen.getByText(/No days yet/i)).toBeInTheDocument();
  });

  it('renders days and fires onSelectDay', () => {
    const onSelectDay = vi.fn();
    render(
      <AdminPlanDaysList
        days={[{ id: 1, day_number: 1, title: 'Push' }]}
        selectedDayId={1}
        onSelectDay={onSelectDay}
      />
    );
    expect(screen.getByText('Day 1: Push')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Day 1: Push'));
    expect(onSelectDay).toHaveBeenCalledWith(1);
  });
});
