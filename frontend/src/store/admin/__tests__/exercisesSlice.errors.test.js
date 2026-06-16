import useAdminStore from '../../adminStore';
import * as exercisesService from '../../../services/exercises';

vi.mock('../../../services/exercises');

const get = () => useAdminStore.getState();

const cases = [
  ['fetchExercises', () => get().fetchExercises(), 'getExercises', 'exercisesError'],
  ['fetchExerciseDetail', () => get().fetchExerciseDetail(5), 'getExercise', 'exercisesError'],
  ['createExercise', () => get().createExercise({}), 'createExercise', 'exerciseMutationError'],
  ['updateExercise', () => get().updateExercise(5, {}), 'updateExercise', 'exerciseMutationError'],
  ['deleteExercise', () => get().deleteExercise(5), 'deleteExercise', 'exerciseMutationError'],
  ['fetchMuscleGroups', () => get().fetchMuscleGroups(), 'getMuscleGroups', 'referenceDataError'],
  ['fetchEquipmentTypes', () => get().fetchEquipmentTypes(), 'getEquipmentTypes', 'referenceDataError'],
  ['fetchDifficultyLevels', () => get().fetchDifficultyLevels(), 'getDifficultyLevels', 'referenceDataError'],
  ['fetchExerciseReferenceData', () => get().fetchExerciseReferenceData(), 'getMuscleGroups', 'referenceDataError'],
  ['addExerciseMedia', () => get().addExerciseMedia(5, {}), 'addExerciseMedia', 'exerciseMediaError'],
  ['deleteExerciseMedia', () => get().deleteExerciseMedia(5, 1), 'deleteExerciseMedia', 'exerciseMediaError'],
];

describe('adminStore exercises slice — error paths', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Empty the cached reference lists so the fetch actions actually call the service.
    useAdminStore.setState({ muscleGroups: [], equipmentTypes: [], difficultyLevels: [], referenceDataLoading: false, exercises: [{ id: 5 }] });
  });

  it.each(cases)('%s rejects and records %s', async (name, invoke, service, errorField) => {
    exercisesService[service].mockRejectedValue(new Error('boom'));
    await expect(invoke()).rejects.toBeDefined();
    expect(useAdminStore.getState()[errorField]).toBeTruthy();
  });
});
