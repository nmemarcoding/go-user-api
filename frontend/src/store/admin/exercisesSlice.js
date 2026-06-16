import {
  addExerciseMedia as addExerciseMediaService,
  createExercise as createExerciseService,
  deleteExercise as deleteExerciseService,
  deleteExerciseMedia as deleteExerciseMediaService,
  getDifficultyLevels,
  getEquipmentTypes,
  getExercise as getExerciseService,
  getExercises as getExercisesService,
  getMuscleGroups,
  updateExercise as updateExerciseService,
} from '../../services/exercises';
import { getApiErrorMessage } from '../../utils/apiError';
import { DEFAULT_EXERCISES_FILTERS, DEFAULT_EXERCISES_LIMIT } from './constants';

const updateExerciseList = (exercises, exerciseId, updater) =>
  exercises.map((exercise) => (exercise.id === Number(exerciseId) ? updater(exercise) : exercise));

const normalizeExerciseListItem = (exercise) => exercise || null;

export const createExercisesSlice = (set, get) => ({
  exercises: [],
  selectedExercise: null,
  exercisesLoading: false,
  exercisesError: null,
  exercisesPagination: {
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    perPage: DEFAULT_EXERCISES_LIMIT,
  },
  exercisesFilters: DEFAULT_EXERCISES_FILTERS,
  muscleGroups: [],
  equipmentTypes: [],
  difficultyLevels: [],
  referenceDataLoading: false,
  referenceDataError: null,
  exerciseMutationLoading: false,
  exerciseMutationError: null,
  exerciseMediaLoading: false,
  exerciseMediaError: null,

  fetchExercises: async (
    page = 1,
    filters = get().exercisesFilters,
    limit = DEFAULT_EXERCISES_LIMIT
  ) => {
    set({ exercisesLoading: true, exercisesError: null });
    try {
      const query = {
        page,
        per_page: limit,
      };

      if (filters.search) {
        query.search = filters.search;
      }
      if (filters.muscleGroup) {
        query.muscle_group_id = filters.muscleGroup;
      }
      if (filters.equipmentType) {
        query.equipment_type_id = filters.equipmentType;
      }
      if (filters.difficulty) {
        query.difficulty_level_id = filters.difficulty;
      }
      if (filters.active && filters.active !== 'all') {
        query.is_active = filters.active === 'active' ? 'true' : 'false';
      }

      const result = (await getExercisesService(query)) || {};
      const items = Array.isArray(result.items) ? result.items.map(normalizeExerciseListItem).filter(Boolean) : [];

      set({
        exercises: items,
        exercisesPagination: result.pagination || {
          currentPage: page,
          totalPages: 1,
          totalRecords: 0,
          perPage: limit,
        },
        exercisesLoading: false,
        exercisesError: null,
      });
      return result;
    } catch (error) {
      set({
        exercisesLoading: false,
        exercisesError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchExerciseDetail: async (exerciseId) => {
    set({ exercisesLoading: true, exercisesError: null, selectedExercise: null });
    try {
      const result = await getExerciseService(exerciseId);
      const exercise = result?.exercise || result || null;
      set({
        selectedExercise: exercise,
        exercisesLoading: false,
        exercisesError: null,
      });
      return exercise;
    } catch (error) {
      set({
        exercisesLoading: false,
        exercisesError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  clearSelectedExercise: () => set({ selectedExercise: null, exerciseMutationError: null, exerciseMediaError: null }),

  fetchMuscleGroups: async () => {
    if (get().muscleGroups.length > 0) {
      return get().muscleGroups;
    }

    set({ referenceDataLoading: true, referenceDataError: null });
    try {
      const items = await getMuscleGroups();
      set({
        muscleGroups: items || [],
        referenceDataLoading: false,
        referenceDataError: null,
      });
      return items || [];
    } catch (error) {
      set({
        referenceDataLoading: false,
        referenceDataError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchEquipmentTypes: async () => {
    if (get().equipmentTypes.length > 0) {
      return get().equipmentTypes;
    }

    set({ referenceDataLoading: true, referenceDataError: null });
    try {
      const items = await getEquipmentTypes();
      set({
        equipmentTypes: items || [],
        referenceDataLoading: false,
        referenceDataError: null,
      });
      return items || [];
    } catch (error) {
      set({
        referenceDataLoading: false,
        referenceDataError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchDifficultyLevels: async () => {
    if (get().difficultyLevels.length > 0) {
      return get().difficultyLevels;
    }

    set({ referenceDataLoading: true, referenceDataError: null });
    try {
      const items = await getDifficultyLevels();
      set({
        difficultyLevels: items || [],
        referenceDataLoading: false,
        referenceDataError: null,
      });
      return items || [];
    } catch (error) {
      set({
        referenceDataLoading: false,
        referenceDataError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchExerciseReferenceData: async () => {
    set({ referenceDataLoading: true, referenceDataError: null });
    try {
      const [muscleGroups, equipmentTypes, difficultyLevels] = await Promise.all([
        getMuscleGroups(),
        getEquipmentTypes(),
        getDifficultyLevels(),
      ]);

      set({
        muscleGroups: muscleGroups || [],
        equipmentTypes: equipmentTypes || [],
        difficultyLevels: difficultyLevels || [],
        referenceDataLoading: false,
        referenceDataError: null,
      });
      return { muscleGroups: muscleGroups || [], equipmentTypes: equipmentTypes || [], difficultyLevels: difficultyLevels || [] };
    } catch (error) {
      set({
        referenceDataLoading: false,
        referenceDataError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  createExercise: async (payload) => {
    set({ exerciseMutationLoading: true, exerciseMutationError: null });
    try {
      const response = await createExerciseService(payload);
      const exercise = response?.exercise || null;
      set({
        exerciseMutationLoading: false,
        exerciseMutationError: null,
        selectedExercise: exercise,
      });
      return response;
    } catch (error) {
      set({
        exerciseMutationLoading: false,
        exerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateExercise: async (exerciseId, payload) => {
    set({ exerciseMutationLoading: true, exerciseMutationError: null });
    const previousExercises = get().exercises;
    const previousSelectedExercise = get().selectedExercise;
    try {
      const response = await updateExerciseService(exerciseId, payload);
      const exercise = response?.exercise || null;
      if (exercise) {
        set({
          exercises: updateExerciseList(previousExercises, exerciseId, () => exercise),
          selectedExercise: previousSelectedExercise?.id === Number(exerciseId) ? exercise : previousSelectedExercise,
          exerciseMutationLoading: false,
          exerciseMutationError: null,
        });
      } else {
        set({ exerciseMutationLoading: false, exerciseMutationError: null });
      }
      return response;
    } catch (error) {
      set({
        exercises: previousExercises,
        selectedExercise: previousSelectedExercise,
        exerciseMutationLoading: false,
        exerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deleteExercise: async (exerciseId) => {
    const previousExercises = get().exercises;
    const previousSelectedExercise = get().selectedExercise;
    set({
      exerciseMutationLoading: true,
      exercises: previousExercises.filter((exercise) => exercise.id !== Number(exerciseId)),
      selectedExercise: previousSelectedExercise?.id === Number(exerciseId) ? null : previousSelectedExercise,
      exerciseMutationError: null,
    });

    try {
      const response = await deleteExerciseService(exerciseId);
      set({ exerciseMutationLoading: false, exerciseMutationError: null });
      return response;
    } catch (error) {
      set({
        exerciseMutationLoading: false,
        exercises: previousExercises,
        selectedExercise: previousSelectedExercise,
        exerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  setExercisesFilter: async (filterKey, filterValue) => {
    const nextFilters = {
      ...get().exercisesFilters,
      [filterKey]: filterValue,
    };

    set({ exercisesFilters: nextFilters });
    return get().fetchExercises(1, nextFilters);
  },

  clearExercisesFilters: async () => {
    set({ exercisesFilters: DEFAULT_EXERCISES_FILTERS });
    return get().fetchExercises(1, DEFAULT_EXERCISES_FILTERS);
  },

  clearExercisesError: () => set({ exercisesError: null, exerciseMutationError: null, exerciseMediaError: null }),

  addExerciseMedia: async (exerciseId, payload) => {
    set({ exerciseMediaLoading: true, exerciseMediaError: null });
    try {
      const response = await addExerciseMediaService(exerciseId, payload);
      const media = response?.exercise_media || response?.media || null;
      const selectedExercise = get().selectedExercise;

      if (media && selectedExercise?.id === Number(exerciseId)) {
        const nextMedia = [...(selectedExercise.media || []), media];
        const nextThumbnail = selectedExercise.thumbnail || media?.media_type ? {
          url: media.url,
          media_type: media.media_type,
          sort_order: media.sort_order,
        } : selectedExercise.thumbnail;

        set({
          selectedExercise: {
            ...selectedExercise,
            media: nextMedia,
            thumbnail: selectedExercise.thumbnail || nextThumbnail,
          },
        });
      }

      set({ exerciseMediaLoading: false, exerciseMediaError: null });
      return response;
    } catch (error) {
      set({
        exerciseMediaLoading: false,
        exerciseMediaError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deleteExerciseMedia: async (exerciseId, mediaId) => {
    set({ exerciseMediaLoading: true, exerciseMediaError: null });
    const previousSelectedExercise = get().selectedExercise;
    try {
      const response = await deleteExerciseMediaService(exerciseId, mediaId);
      const media = response?.exercise_media || null;

      if (previousSelectedExercise?.id === Number(exerciseId)) {
        const nextMedia = (previousSelectedExercise.media || []).filter((item) => item.id !== Number(mediaId));
        const nextThumbnail = nextMedia[0] ? {
          url: nextMedia[0].url,
          media_type: nextMedia[0].media_type,
          sort_order: nextMedia[0].sort_order,
        } : null;

        set({
          selectedExercise: {
            ...previousSelectedExercise,
            media: nextMedia,
            thumbnail: nextThumbnail,
          },
        });
      }

      set({ exerciseMediaLoading: false, exerciseMediaError: null });
      return media;
    } catch (error) {
      set({
        exerciseMediaLoading: false,
        exerciseMediaError: getApiErrorMessage(error),
      });
      throw error;
    }
  },
});
