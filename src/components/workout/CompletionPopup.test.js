import { fireEvent, render, screen } from '@testing-library/react';
import CompletionPopup from './CompletionPopup';

const popup = {
  planName: 'Push Day',
  durationSeconds: 1800,
  totalVolume: 5000,
  totalReps: 120,
  completedSets: 9,
  totalSets: 10,
  completedExercises: 3,
  totalExercises: 4,
};

describe('CompletionPopup', () => {
  it('renders nothing without a popup', () => {
    const { container } = render(<CompletionPopup popup={null} onClose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the workout summary and dismisses', () => {
    const onClose = vi.fn();
    render(<CompletionPopup popup={popup} onClose={onClose} />);

    expect(screen.getByText('Workout complete')).toBeInTheDocument();
    expect(screen.getByText(/Push Day/)).toBeInTheDocument();
    expect(screen.getByText('9/10 sets done. Consistency wins.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /awesome/i }));
    expect(onClose).toHaveBeenCalled();
  });
});
