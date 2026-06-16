import { fireEvent, render, screen } from '@testing-library/react';
import AdminWorkoutDetailsModal from './AdminWorkoutDetailsModal';

describe('AdminWorkoutDetailsModal', () => {
  it('shows a loading message', () => {
    render(<AdminWorkoutDetailsModal isOpen loading details={null} onClose={() => {}} />);
    expect(screen.getByText('Loading workout details...')).toBeInTheDocument();
  });

  it('renders the workout summary, exercises and sets', () => {
    const details = {
      name: 'Push Day',
      duration_seconds: 1800,
      status: 'completed',
      exercises: [
        {
          exercise: { name: 'Bench Press' },
          sets: [{ set_number: 1, actual_reps: 8, actual_weight_value: 60, actual_weight_unit: 'kg', is_completed: true }],
        },
      ],
    };
    render(<AdminWorkoutDetailsModal isOpen loading={false} details={details} onClose={() => {}} />);

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Exercises (1)')).toBeInTheDocument();
    expect(screen.getByText('30 minutes')).toBeInTheDocument();
  });

  it('shows a no-data message when there are no details', () => {
    render(<AdminWorkoutDetailsModal isOpen loading={false} details={null} onClose={() => {}} />);
    expect(screen.getByText('No workout data available')).toBeInTheDocument();
  });

  it('calls onClose from the Close button', () => {
    const onClose = vi.fn();
    render(<AdminWorkoutDetailsModal isOpen loading={false} details={{ name: 'X', exercises: [] }} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});
