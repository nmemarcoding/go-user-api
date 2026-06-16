import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../store/adminStore', () => ({ default: vi.fn() }));

import useAdminStore from '../../store/adminStore';
import AdminMuscleGroupSelect from './AdminMuscleGroupSelect';
import AdminEquipmentTypeSelect from './AdminEquipmentTypeSelect';
import AdminDifficultyLevelSelect from './AdminDifficultyLevelSelect';
import AdminPlanCategorySelect from './AdminPlanCategorySelect';
import AdminPlanDifficultyLevelSelect from './AdminPlanDifficultyLevelSelect';

const fetchMuscleGroups = vi.fn().mockResolvedValue(null);
const fetchEquipmentTypes = vi.fn().mockResolvedValue(null);
const fetchDifficultyLevels = vi.fn().mockResolvedValue(null);
const fetchPlanCategories = vi.fn().mockResolvedValue(null);

const state = {
  muscleGroups: [{ id: 1, name: 'Chest' }],
  equipmentTypes: [{ id: 2, name: 'Barbell' }],
  difficultyLevels: [{ id: 3, name: 'Beginner' }],
  planCategories: [{ id: 4, name: 'Strength' }],
  referenceDataLoading: false,
  planCategoriesLoading: false,
  fetchMuscleGroups,
  fetchEquipmentTypes,
  fetchDifficultyLevels,
  fetchPlanCategories,
};

beforeEach(() => {
  vi.clearAllMocks();
  // CRA enables resetMocks, so (re)apply resolved implementations each test.
  fetchMuscleGroups.mockResolvedValue(null);
  fetchEquipmentTypes.mockResolvedValue(null);
  fetchDifficultyLevels.mockResolvedValue(null);
  fetchPlanCategories.mockResolvedValue(null);
  useAdminStore.mockImplementation((selector) => selector(state));
});

describe('admin reference selects', () => {
  it('AdminMuscleGroupSelect renders options and forwards changes', () => {
    const onChange = vi.fn();
    render(<AdminMuscleGroupSelect value="" onChange={onChange} />);
    expect(screen.getByRole('option', { name: 'Chest' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Primary Muscle Group'), { target: { value: '1' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('AdminEquipmentTypeSelect renders options', () => {
    render(<AdminEquipmentTypeSelect value="" onChange={() => {}} />);
    expect(screen.getByRole('option', { name: 'Barbell' })).toBeInTheDocument();
  });

  it('AdminDifficultyLevelSelect renders options', () => {
    render(<AdminDifficultyLevelSelect value="" onChange={() => {}} />);
    expect(screen.getByRole('option', { name: 'Beginner' })).toBeInTheDocument();
  });

  it('AdminPlanCategorySelect renders options', () => {
    render(<AdminPlanCategorySelect value="" onChange={() => {}} />);
    expect(screen.getByRole('option', { name: 'Strength' })).toBeInTheDocument();
  });

  it('AdminPlanDifficultyLevelSelect (wrapper) renders options', () => {
    render(<AdminPlanDifficultyLevelSelect value="" onChange={() => {}} />);
    expect(screen.getByRole('option', { name: 'Beginner' })).toBeInTheDocument();
  });

  it('fetches reference data when the list is empty', () => {
    useAdminStore.mockImplementation((selector) => selector({ ...state, muscleGroups: [] }));
    render(<AdminMuscleGroupSelect value="" onChange={() => {}} />);
    expect(fetchMuscleGroups).toHaveBeenCalled();
  });
});
