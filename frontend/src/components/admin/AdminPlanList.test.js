import { fireEvent, render, screen } from '@testing-library/react';
import AdminPlanList from './AdminPlanList';

const plans = [
  { id: 1, name: 'Strength', slug: 'strength', is_active: true, category: { name: 'Strength' }, days_per_week: 4, difficulty_level_id: 3 },
];

describe('AdminPlanList', () => {
  it('renders plan rows with a resolved difficulty label', () => {
    render(<AdminPlanList plans={plans} difficultyLevels={[{ id: 3, name: 'Advanced' }]} />);
    expect(screen.getAllByText('Strength').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Advanced').length).toBeGreaterThan(0);
  });

  it('fires edit, builder and delete callbacks', () => {
    const onEdit = vi.fn();
    const onBuilder = vi.fn();
    const onDelete = vi.fn();
    render(<AdminPlanList plans={plans} onEdit={onEdit} onBuilder={onBuilder} onDelete={onDelete} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Builder' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(onEdit).toHaveBeenCalledWith(plans[0]);
    expect(onBuilder).toHaveBeenCalledWith(plans[0]);
    expect(onDelete).toHaveBeenCalledWith(plans[0]);
  });

  it('reports status changes as a boolean active flag', () => {
    const onStatusChange = vi.fn();
    render(<AdminPlanList plans={plans} onStatusChange={onStatusChange} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'inactive' } });
    expect(onStatusChange).toHaveBeenCalledWith(plans[0], false);
  });
});
