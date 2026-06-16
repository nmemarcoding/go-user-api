import { fireEvent, render, screen } from '@testing-library/react';
import AdminPlanExerciseSetConfigurator from './AdminPlanExerciseSetConfigurator';

describe('AdminPlanExerciseSetConfigurator', () => {
  it('prompts to select an exercise when none is given', () => {
    render(<AdminPlanExerciseSetConfigurator exercise={null} />);
    expect(screen.getByText('No exercise selected')).toBeInTheDocument();
  });

  it('shows a loader while loading with no sets', () => {
    render(<AdminPlanExerciseSetConfigurator exercise={{ name: 'Bench' }} sets={[]} loading />);
    expect(screen.getByText(/Loading sets/i)).toBeInTheDocument();
  });

  it('shows an empty-sets state with an Add Set action', () => {
    const onAddSet = vi.fn();
    render(<AdminPlanExerciseSetConfigurator exercise={{ name: 'Bench' }} sets={[]} onAddSet={onAddSet} />);
    expect(screen.getByText('No sets yet')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add Set' })[0]);
    expect(onAddSet).toHaveBeenCalled();
  });

  it('renders sets and fires edit/delete callbacks', () => {
    const onEditSet = vi.fn();
    const onDeleteSet = vi.fn();
    const set = { id: 1, set_number: 1, target_reps_min: 8, target_reps_max: 10 };
    render(
      <AdminPlanExerciseSetConfigurator exercise={{ name: 'Bench' }} sets={[set]} onEditSet={onEditSet} onDeleteSet={onDeleteSet} />
    );
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onEditSet).toHaveBeenCalledWith(set);
    expect(onDeleteSet).toHaveBeenCalledWith(set);
  });
});
