import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('./AdminPlanCategorySelect', () => ({ default: () => <div>CategorySelect</div> }));
vi.mock('./AdminPlanDifficultyLevelSelect', () => ({ default: () => <div>DifficultySelect</div> }));

import AdminPlanForm from './AdminPlanForm';

const values = {
  name: 'Strength',
  slug: 'strength',
  category_id: '1',
  days_per_week: '4',
  difficulty_level_id: '',
  description: '',
  is_active: true,
};

describe('AdminPlanForm', () => {
  it('renders create mode and forwards changes + submit', () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(<AdminPlanForm values={values} onChange={onChange} onSubmit={onSubmit} onCancel={() => {}} />);

    expect(screen.getByLabelText('Name')).toHaveValue('Strength');
    expect(screen.getByLabelText('Days Per Week')).toHaveValue(4);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Power' } });
    expect(onChange).toHaveBeenCalledWith('name', 'Power');

    fireEvent.click(screen.getByRole('button', { name: 'Create Plan' }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('shows field errors', () => {
    render(<AdminPlanForm values={values} errors={{ name: 'Required', slug: 'Bad' }} onChange={() => {}} onSubmit={(e) => e.preventDefault()} onCancel={() => {}} />);
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByText('Bad')).toBeInTheDocument();
  });

  it('renders edit mode with Update + Delete', () => {
    const onDelete = vi.fn();
    render(<AdminPlanForm mode="edit" values={values} onChange={() => {}} onSubmit={(e) => e.preventDefault()} onCancel={() => {}} onDelete={onDelete} />);
    expect(screen.getByRole('button', { name: 'Update Plan' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalled();
  });
});
