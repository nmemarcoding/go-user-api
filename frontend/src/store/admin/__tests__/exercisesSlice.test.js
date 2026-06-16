import useAdminStore from '../../adminStore';
import * as exercisesService from '../../../services/exercises';

vi.mock('../../../services/exercises');

const get = () => useAdminStore.getState();

const reset = () =>
  useAdminStore.setState({
    exercises: [],
    selectedExercise: null,
    exercisesLoading: false,
    exercisesError: null,
    muscleGroups: [],
    equipmentTypes: [],
    difficultyLevels: [],
    referenceDataLoading: false,
    referenceDataError: null,
    exerciseMutationLoading: false,
    exerciseMutationError: null,
    exerciseMediaLoading: false,
    exerciseMediaError: null,
  });

describe('adminStore exercises slice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    reset();
  });

  it('fetchExercises loads items and pagination', async () => {
    exercisesService.getExercises.mockResolvedValue({ items: [{ id: 1 }], pagination: { currentPage: 1 } });
    await get().fetchExercises(1, { search: 'press' });
    expect(get().exercises).toEqual([{ id: 1 }]);
    expect(get().exercisesLoading).toBe(false);
  });

  it('fetchExercises records an error on failure', async () => {
    exercisesService.getExercises.mockRejectedValue(new Error('boom'));
    await expect(get().fetchExercises()).rejects.toBeDefined();
    expect(get().exercisesError).toBeTruthy();
  });

  it('fetchExerciseDetail stores the selected exercise', async () => {
    exercisesService.getExercise.mockResolvedValue({ exercise: { id: 5, name: 'Squat' } });
    await get().fetchExerciseDetail(5);
    expect(get().selectedExercise).toEqual({ id: 5, name: 'Squat' });
  });

  it('createExercise stores the created exercise', async () => {
    exercisesService.createExercise.mockResolvedValue({ exercise: { id: 7 } });
    await get().createExercise({ name: 'New' });
    expect(get().selectedExercise).toEqual({ id: 7 });
  });

  it('updateExercise updates the exercise in the list', async () => {
    useAdminStore.setState({ exercises: [{ id: 7, name: 'Old' }] });
    exercisesService.updateExercise.mockResolvedValue({ exercise: { id: 7, name: 'New' } });
    await get().updateExercise(7, { name: 'New' });
    expect(get().exercises).toEqual([{ id: 7, name: 'New' }]);
  });

  it('deleteExercise removes optimistically and rolls back on error', async () => {
    useAdminStore.setState({ exercises: [{ id: 7 }, { id: 8 }] });
    exercisesService.deleteExercise.mockRejectedValue(new Error('no'));
    await expect(get().deleteExercise(7)).rejects.toBeDefined();
    expect(get().exercises).toEqual([{ id: 7 }, { id: 8 }]);
    expect(get().exerciseMutationError).toBeTruthy();
  });

  it('deleteExercise removes on success', async () => {
    useAdminStore.setState({ exercises: [{ id: 7 }, { id: 8 }] });
    exercisesService.deleteExercise.mockResolvedValue({});
    await get().deleteExercise(7);
    expect(get().exercises).toEqual([{ id: 8 }]);
  });

  it('fetchMuscleGroups loads and then caches', async () => {
    exercisesService.getMuscleGroups.mockResolvedValue([{ id: 1 }]);
    await get().fetchMuscleGroups();
    expect(get().muscleGroups).toEqual([{ id: 1 }]);
    await get().fetchMuscleGroups();
    expect(exercisesService.getMuscleGroups).toHaveBeenCalledTimes(1);
  });

  it('fetchEquipmentTypes and fetchDifficultyLevels load reference data', async () => {
    exercisesService.getEquipmentTypes.mockResolvedValue([{ id: 2 }]);
    exercisesService.getDifficultyLevels.mockResolvedValue([{ id: 3 }]);
    await get().fetchEquipmentTypes();
    await get().fetchDifficultyLevels();
    expect(get().equipmentTypes).toEqual([{ id: 2 }]);
    expect(get().difficultyLevels).toEqual([{ id: 3 }]);
  });

  it('fetchExerciseReferenceData loads all three lists', async () => {
    exercisesService.getMuscleGroups.mockResolvedValue([{ id: 1 }]);
    exercisesService.getEquipmentTypes.mockResolvedValue([{ id: 2 }]);
    exercisesService.getDifficultyLevels.mockResolvedValue([{ id: 3 }]);
    await get().fetchExerciseReferenceData();
    expect(get().muscleGroups).toHaveLength(1);
    expect(get().equipmentTypes).toHaveLength(1);
    expect(get().difficultyLevels).toHaveLength(1);
  });

  it('setExercisesFilter updates filters and refetches', async () => {
    exercisesService.getExercises.mockResolvedValue({ items: [], pagination: {} });
    await get().setExercisesFilter('search', 'bench');
    expect(get().exercisesFilters.search).toBe('bench');
    expect(exercisesService.getExercises).toHaveBeenCalled();
  });

  it('clearExercisesFilters resets and refetches', async () => {
    exercisesService.getExercises.mockResolvedValue({ items: [], pagination: {} });
    await get().clearExercisesFilters();
    expect(get().exercisesFilters.active).toBe('all');
  });

  it('clearExercisesError and clearSelectedExercise reset state', () => {
    useAdminStore.setState({ exercisesError: 'x', selectedExercise: { id: 1 } });
    get().clearExercisesError();
    get().clearSelectedExercise();
    expect(get().exercisesError).toBeNull();
    expect(get().selectedExercise).toBeNull();
  });

  it('addExerciseMedia appends media to the selected exercise', async () => {
    useAdminStore.setState({ selectedExercise: { id: 5, media: [] } });
    exercisesService.addExerciseMedia.mockResolvedValue({ exercise_media: { id: 1, url: 'u', media_type: 'image' } });
    await get().addExerciseMedia(5, {});
    expect(get().selectedExercise.media).toHaveLength(1);
  });

  it('deleteExerciseMedia removes media from the selected exercise', async () => {
    useAdminStore.setState({ selectedExercise: { id: 5, media: [{ id: 1 }, { id: 2 }] } });
    exercisesService.deleteExerciseMedia.mockResolvedValue({ exercise_media: { id: 1 } });
    await get().deleteExerciseMedia(5, 1);
    expect(get().selectedExercise.media).toEqual([{ id: 2 }]);
  });
});
