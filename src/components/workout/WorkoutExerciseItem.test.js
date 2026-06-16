import { render, screen } from '@testing-library/react';
import WorkoutExerciseItem from './WorkoutExerciseItem';

describe('WorkoutExerciseItem', () => {
  it('renders the exercise name and completed/total set count', () => {
    render(
      <WorkoutExerciseItem
        index={0}
        exercise={{
          exercise_name_snapshot: 'Bench Press',
          sets: [{ is_completed: true }, { is_completed: false }],
        }}
      />
    );
    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('1/2 completed')).toBeInTheDocument();
    expect(screen.getByText('Set 1')).toBeInTheDocument();
  });

  it('falls back to a generic name when none is provided', () => {
    render(<WorkoutExerciseItem index={2} exercise={{ sets: [] }} />);
    expect(screen.getByText('Exercise 3')).toBeInTheDocument();
  });
});
