import { fireEvent, render, screen } from '@testing-library/react';
import AdminExerciseList from './AdminExerciseList';

const exercises = [
  { id: 1, name: 'Squat', slug: 'squat', is_active: true, primary_muscle_group: { name: 'Legs' }, equipment_type_id: 2, difficulty_level_id: 3 },
];

describe('AdminExerciseList', () => {
  it('renders exercise rows with resolved equipment/difficulty labels', () => {
    render(
      <AdminExerciseList
        exercises={exercises}
        equipmentTypes={[{ id: 2, name: 'Barbell' }]}
        difficultyLevels={[{ id: 3, name: 'Advanced' }]}
      />
    );
    expect(screen.getAllByText('Squat').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Barbell').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Advanced').length).toBeGreaterThan(0);
  });

  it('fires onEdit and onDelete callbacks', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<AdminExerciseList exercises={exercises} onEdit={onEdit} onDelete={onDelete} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(onEdit).toHaveBeenCalledWith(exercises[0]);
    expect(onDelete).toHaveBeenCalledWith(exercises[0]);
  });
});
