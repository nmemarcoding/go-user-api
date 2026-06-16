import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('./AdminMuscleGroupSelect', () => ({ default: () => <div>MuscleGroupSelect</div> }));
vi.mock('./AdminEquipmentTypeSelect', () => ({ default: () => <div>EquipmentSelect</div> }));
vi.mock('./AdminDifficultyLevelSelect', () => ({ default: () => <div>DifficultySelect</div> }));

import AdminExerciseForm from './AdminExerciseForm';

const values = {
  name: 'Squat',
  slug: 'squat',
  primary_muscle_group_id: '1',
  equipment_type_id: '',
  difficulty_level_id: '',
  description: '',
  instructions: '',
  is_active: true,
};

const setup = (props = {}) => {
  const onChange = vi.fn();
  const onSubmit = vi.fn((e) => e.preventDefault());
  const onCancel = vi.fn();
  render(<AdminExerciseForm values={values} onChange={onChange} onSubmit={onSubmit} onCancel={onCancel} {...props} />);
  return { onChange, onSubmit, onCancel };
};

describe('AdminExerciseForm', () => {
  it('renders create mode with the create submit label and field values', () => {
    setup();
    expect(screen.getByLabelText('Name')).toHaveValue('Squat');
    expect(screen.getByRole('button', { name: 'Create Exercise' })).toBeInTheDocument();
  });

  it('forwards field changes and submission', () => {
    const { onChange, onSubmit } = setup();
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Front Squat' } });
    expect(onChange).toHaveBeenCalledWith('name', 'Front Squat');
    fireEvent.click(screen.getByRole('button', { name: 'Create Exercise' }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('shows validation errors', () => {
    setup({ errors: { name: 'Name is required', slug: 'Bad slug' } });
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Bad slug')).toBeInTheDocument();
  });

  it('renders edit mode with Update + Delete and fires their handlers', () => {
    const onDelete = vi.fn();
    const onCancel = vi.fn();
    render(
      <AdminExerciseForm mode="edit" values={values} onChange={() => {}} onSubmit={(e) => e.preventDefault()} onCancel={onCancel} onDelete={onDelete} />
    );
    expect(screen.getByRole('button', { name: 'Update Exercise' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onDelete).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
  });
});
