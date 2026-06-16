import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../store/adminStore', () => ({ default: vi.fn() }));

import useAdminStore from '../../store/adminStore';
import AdminExercisePickerModal from './AdminExercisePickerModal';

const exercises = [
  { id: 1, name: 'Bench Press', slug: 'bench-press' },
  { id: 2, name: 'Squat', slug: 'squat' },
];

beforeEach(() => {
  const state = {
    muscleGroups: [],
    equipmentTypes: [],
    fetchExerciseReferenceData: vi.fn().mockResolvedValue(null),
  };
  useAdminStore.mockImplementation((selector) => selector(state));
});

describe('AdminExercisePickerModal', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<AdminExercisePickerModal isOpen={false} exercises={exercises} onClose={() => {}} onSelect={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists exercises and filters by the search term', () => {
    render(<AdminExercisePickerModal isOpen exercises={exercises} onClose={() => {}} onSelect={() => {}} />);
    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Squat')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search exercises'), { target: { value: 'bench' } });
    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.queryByText('Squat')).not.toBeInTheDocument();
  });
});
