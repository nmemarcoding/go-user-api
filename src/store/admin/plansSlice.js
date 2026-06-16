import {
  createWorkoutPlan as createWorkoutPlanService,
  createWorkoutPlanDay as createWorkoutPlanDayService,
  createWorkoutPlanDayExercise as createWorkoutPlanDayExerciseService,
  createWorkoutPlanDayExerciseSet as createWorkoutPlanDayExerciseSetService,
  deleteWorkoutPlan as deleteWorkoutPlanService,
  deleteWorkoutPlanDay as deleteWorkoutPlanDayService,
  deleteWorkoutPlanDayExercise as deleteWorkoutPlanDayExerciseService,
  deleteWorkoutPlanDayExerciseSet as deleteWorkoutPlanDayExerciseSetService,
  getPlanCategories,
  getWorkoutPlan as getWorkoutPlanService,
  getWorkoutPlanDayExerciseSets as getWorkoutPlanDayExerciseSetsService,
  getWorkoutPlanDayExercises as getWorkoutPlanDayExercisesService,
  getWorkoutPlanDays as getWorkoutPlanDaysService,
  getWorkoutPlans as getWorkoutPlansService,
  patchWorkoutPlan as patchWorkoutPlanService,
  patchWorkoutPlanDay as patchWorkoutPlanDayService,
  patchWorkoutPlanDayExercise as patchWorkoutPlanDayExerciseService,
  patchWorkoutPlanDayExerciseSet as patchWorkoutPlanDayExerciseSetService,
  updateWorkoutPlan as updateWorkoutPlanService,
  updateWorkoutPlanDay as updateWorkoutPlanDayService,
  updateWorkoutPlanDayExercise as updateWorkoutPlanDayExerciseService,
  updateWorkoutPlanDayExerciseSet as updateWorkoutPlanDayExerciseSetService,
} from '../../services/plans';
import { getApiErrorMessage } from '../../utils/apiError';
import { DEFAULT_PLANS_FILTERS, DEFAULT_PLANS_LIMIT } from './constants';

const normalizePlanListItem = (plan) => plan || null;

const sortByNumber = (left, right, key) => Number(left?.[key] || 0) - Number(right?.[key] || 0);

const withPlanDayExerciseCount = (days, dayId, count) =>
  days.map((day) => (day.id === Number(dayId) ? { ...day, exercises_count: count } : day));

export const createPlansSlice = (set, get) => ({
  plans: [],
  currentPlan: null,
  planDays: [],
  selectedPlanDayId: null,
  selectedPlanDayExercises: [],
  selectedPlanExerciseId: null,
  selectedPlanExerciseSets: [],
  plansLoading: false,
  plansError: null,
  plansPagination: {
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    perPage: DEFAULT_PLANS_LIMIT,
  },
  plansFilters: DEFAULT_PLANS_FILTERS,
  planCategories: [],
  planCategoriesLoading: false,
  planCategoriesError: null,
  planMutationLoading: false,
  planMutationError: null,
  planDaysLoading: false,
  planDaysError: null,
  planDayMutationLoading: false,
  planDayMutationError: null,
  planExercisesLoading: false,
  planExercisesError: null,
  planExerciseMutationLoading: false,
  planExerciseMutationError: null,
  planExerciseSetsLoading: false,
  planExerciseSetsError: null,
  planSetMutationLoading: false,
  planSetMutationError: null,

  fetchWorkoutPlans: async (page = 1, filters = get().plansFilters, limit = DEFAULT_PLANS_LIMIT) => {
    set({ plansLoading: true, plansError: null });
    try {
      const query = {
        page,
        per_page: limit,
      };

      if (filters?.category) {
        query.category_id = filters.category;
      }
      if (filters?.difficulty) {
        query.difficulty_level_id = filters.difficulty;
      }
      if (filters?.daysPerWeek) {
        query.days_per_week = filters.daysPerWeek;
      }
      if (filters?.active) {
        if (filters.active === 'all') {
          query.is_active = 'all';
        } else {
          query.is_active = filters.active === 'active' ? 'true' : 'false';
        }
      }

      const result = (await getWorkoutPlansService(query)) || {};
      const items = Array.isArray(result.items) ? result.items.map(normalizePlanListItem).filter(Boolean) : [];

      set({
        plans: items,
        plansPagination: result.pagination || {
          currentPage: page,
          totalPages: 1,
          totalRecords: 0,
          perPage: limit,
        },
        plansLoading: false,
        plansError: null,
        plansFilters: {
          ...get().plansFilters,
          ...filters,
        },
      });
      return { ...result, items };
    } catch (error) {
      set({
        plansLoading: false,
        plansError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchWorkoutPlan: async (planId) => {
    set({
      plansLoading: true,
      plansError: null,
      currentPlan: null,
    });
    try {
      const result = await getWorkoutPlanService(planId);
      const plan = result?.plan || result || null;
      set({
        currentPlan: plan,
        plansLoading: false,
        plansError: null,
      });
      return plan;
    } catch (error) {
      set({
        plansLoading: false,
        plansError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  clearCurrentPlan: () =>
    set({
      currentPlan: null,
      planDays: [],
      selectedPlanDayId: null,
      selectedPlanDayExercises: [],
      selectedPlanExerciseId: null,
      selectedPlanExerciseSets: [],
      planDaysError: null,
      planExercisesError: null,
      planExerciseSetsError: null,
    }),

  fetchPlanCategories: async () => {
    if (get().planCategories.length > 0) {
      return get().planCategories;
    }

    set({ planCategoriesLoading: true, planCategoriesError: null });
    try {
      const items = await getPlanCategories();
      set({
        planCategories: items || [],
        planCategoriesLoading: false,
        planCategoriesError: null,
      });
      return items || [];
    } catch (error) {
      set({
        planCategoriesLoading: false,
        planCategoriesError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  clearPlansError: () => set({ plansError: null, planMutationError: null }),

  setPlansFilter: async (filterKey, filterValue) => {
    const nextFilters = {
      ...get().plansFilters,
      [filterKey]: filterValue,
    };

    set({ plansFilters: nextFilters });
    return nextFilters;
  },

  clearPlansFilters: async () => {
    set({ plansFilters: DEFAULT_PLANS_FILTERS });
    return DEFAULT_PLANS_FILTERS;
  },

  createWorkoutPlan: async (payload) => {
    set({ planMutationLoading: true, planMutationError: null });
    try {
      const response = await createWorkoutPlanService(payload);
      const plan = response?.plan || null;
      set((state) => ({
        plans: plan ? [plan, ...state.plans.filter((item) => item.id !== plan.id)] : state.plans,
        currentPlan: plan || state.currentPlan,
        planMutationLoading: false,
        planMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planMutationLoading: false,
        planMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateWorkoutPlan: async (planId, payload) => {
    const previousPlans = get().plans;
    const previousCurrentPlan = get().currentPlan;
    set({ planMutationLoading: true, planMutationError: null });
    try {
      const response = await updateWorkoutPlanService(planId, payload);
      const plan = response?.plan || null;
      set((state) => ({
        plans: plan
          ? state.plans.map((item) => (item.id === Number(planId) ? plan : item))
          : state.plans,
        currentPlan: plan || state.currentPlan,
        planMutationLoading: false,
        planMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        plans: previousPlans,
        currentPlan: previousCurrentPlan,
        planMutationLoading: false,
        planMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  patchWorkoutPlan: async (planId, payload) => {
    const previousPlans = get().plans;
    const previousCurrentPlan = get().currentPlan;
    set({ planMutationLoading: true, planMutationError: null });
    try {
      const response = await patchWorkoutPlanService(planId, payload);
      const plan = response?.plan || null;
      set((state) => ({
        plans: plan
          ? state.plans.map((item) => (item.id === Number(planId) ? plan : item))
          : state.plans,
        currentPlan: plan || state.currentPlan,
        planMutationLoading: false,
        planMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        plans: previousPlans,
        currentPlan: previousCurrentPlan,
        planMutationLoading: false,
        planMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deleteWorkoutPlan: async (planId) => {
    const previousPlans = get().plans;
    const previousCurrentPlan = get().currentPlan;
    set({
      planMutationLoading: true,
      planMutationError: null,
      plans: previousPlans.filter((item) => item.id !== Number(planId)),
      currentPlan: previousCurrentPlan?.id === Number(planId) ? null : previousCurrentPlan,
    });

    try {
      const response = await deleteWorkoutPlanService(planId);
      set({ planMutationLoading: false, planMutationError: null });
      return response;
    } catch (error) {
      set({
        plans: previousPlans,
        currentPlan: previousCurrentPlan,
        planMutationLoading: false,
        planMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchPlanDays: async (planId) => {
    set({
      planDaysLoading: true,
      planDaysError: null,
      selectedPlanDayExercises: [],
      selectedPlanExerciseId: null,
      selectedPlanExerciseSets: [],
    });
    try {
      const items = await getWorkoutPlanDaysService(planId);
      const days = (Array.isArray(items) ? items : []).map((day) => ({
        ...day,
        exercises_count: Number(day?.exercises_count || 0),
      }));
      set({
        planDays: days,
        selectedPlanDayId: days[0]?.id || null,
        planDaysLoading: false,
        planDaysError: null,
      });
      return days;
    } catch (error) {
      set({
        planDaysLoading: false,
        planDaysError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  selectPlanDay: (dayId) => set({ selectedPlanDayId: dayId }),

  addPlanDay: async (planId, payload) => {
    set({ planDayMutationLoading: true, planDayMutationError: null });
    try {
      const response = await createWorkoutPlanDayService(planId, payload);
      const day = response?.day || null;
      set((state) => {
        const nextDays = day ? [...state.planDays.filter((item) => item.id !== day.id), day] : state.planDays;
        return {
          planDays: nextDays.sort((left, right) => sortByNumber(left, right, 'day_number')),
          selectedPlanDayId: day?.id || state.selectedPlanDayId,
          planDayMutationLoading: false,
          planDayMutationError: null,
        };
      });
      return response;
    } catch (error) {
      set({
        planDayMutationLoading: false,
        planDayMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updatePlanDay: async (planId, dayId, payload) => {
    set({ planDayMutationLoading: true, planDayMutationError: null });
    try {
      const response = await updateWorkoutPlanDayService(planId, dayId, payload);
      const day = response?.day || null;
      set((state) => ({
        planDays: day
          ? state.planDays.map((item) => (item.id === Number(dayId) ? day : item)).sort((left, right) => sortByNumber(left, right, 'day_number'))
          : state.planDays,
        planDayMutationLoading: false,
        planDayMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planDayMutationLoading: false,
        planDayMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  patchPlanDay: async (planId, dayId, payload) => {
    set({ planDayMutationLoading: true, planDayMutationError: null });
    try {
      const response = await patchWorkoutPlanDayService(planId, dayId, payload);
      const day = response?.day || null;
      set((state) => ({
        planDays: day
          ? state.planDays.map((item) => (item.id === Number(dayId) ? day : item)).sort((left, right) => sortByNumber(left, right, 'day_number'))
          : state.planDays,
        planDayMutationLoading: false,
        planDayMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planDayMutationLoading: false,
        planDayMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deletePlanDay: async (planId, dayId) => {
    const previousDays = get().planDays;
    const previousSelectedDayId = get().selectedPlanDayId;
    set({
      planDayMutationLoading: true,
      planDayMutationError: null,
      planDays: previousDays.filter((item) => item.id !== Number(dayId)),
      selectedPlanDayId: previousSelectedDayId === Number(dayId) ? null : previousSelectedDayId,
      selectedPlanDayExercises: previousSelectedDayId === Number(dayId) ? [] : get().selectedPlanDayExercises,
      selectedPlanExerciseId: null,
      selectedPlanExerciseSets: [],
    });

    try {
      const response = await deleteWorkoutPlanDayService(planId, dayId);
      set((state) => ({
        selectedPlanDayId: state.selectedPlanDayId || state.planDays[0]?.id || null,
        planDayMutationLoading: false,
        planDayMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planDays: previousDays,
        selectedPlanDayId: previousSelectedDayId,
        planDayMutationLoading: false,
        planDayMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchDayExercises: async (planId, dayId) => {
    set({
      planExercisesLoading: true,
      planExercisesError: null,
      planExerciseSetsLoading: false,
      planExerciseSetsError: null,
      selectedPlanDayId: dayId,
      selectedPlanDayExercises: [],
      selectedPlanExerciseId: null,
      selectedPlanExerciseSets: [],
    });
    try {
      const items = await getWorkoutPlanDayExercisesService(planId, dayId);
      const exercises = Array.isArray(items) ? items : [];
      set({
        selectedPlanDayExercises: exercises,
        planDays: withPlanDayExerciseCount(get().planDays, dayId, exercises.length),
        planExercisesLoading: false,
        planExercisesError: null,
        planExerciseSetsLoading: false,
        planExerciseSetsError: null,
      });
      return exercises;
    } catch (error) {
      set({
        planExercisesLoading: false,
        planExercisesError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  selectPlanExercise: (exerciseId) => set({ selectedPlanExerciseId: exerciseId }),

  addExerciseToDay: async (planId, dayId, payload) => {
    set({ planExerciseMutationLoading: true, planExerciseMutationError: null });
    try {
      const response = await createWorkoutPlanDayExerciseService(planId, dayId, payload);
      const exercise = response?.plan_day_exercise || response?.exercise || null;
      set((state) => ({
        selectedPlanDayExercises: exercise
          ? [...state.selectedPlanDayExercises.filter((item) => item.id !== exercise.id), exercise].sort((left, right) => sortByNumber(left, right, 'order_index'))
          : state.selectedPlanDayExercises,
        planDays: exercise
          ? withPlanDayExerciseCount(state.planDays, dayId, state.selectedPlanDayExercises.filter((item) => item.id !== exercise.id).length + 1)
          : state.planDays,
        selectedPlanExerciseId: exercise?.id || state.selectedPlanExerciseId,
        planExerciseMutationLoading: false,
        planExerciseMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planExerciseMutationLoading: false,
        planExerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateExerciseInDay: async (planId, dayId, exId, payload) => {
    set({ planExerciseMutationLoading: true, planExerciseMutationError: null });
    try {
      const response = await updateWorkoutPlanDayExerciseService(planId, dayId, exId, payload);
      const exercise = response?.plan_day_exercise || response?.exercise || null;
      set((state) => ({
        selectedPlanDayExercises: exercise
          ? state.selectedPlanDayExercises.map((item) => (item.id === Number(exId) ? exercise : item)).sort((left, right) => sortByNumber(left, right, 'order_index'))
          : state.selectedPlanDayExercises,
        planDays: exercise ? state.planDays : state.planDays,
        planExerciseMutationLoading: false,
        planExerciseMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planExerciseMutationLoading: false,
        planExerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  patchExerciseInDay: async (planId, dayId, exId, payload) => {
    set({ planExerciseMutationLoading: true, planExerciseMutationError: null });
    try {
      const response = await patchWorkoutPlanDayExerciseService(planId, dayId, exId, payload);
      const exercise = response?.plan_day_exercise || response?.exercise || null;
      set((state) => ({
        selectedPlanDayExercises: exercise
          ? state.selectedPlanDayExercises.map((item) => (item.id === Number(exId) ? exercise : item)).sort((left, right) => sortByNumber(left, right, 'order_index'))
          : state.selectedPlanDayExercises,
        planDays: exercise ? state.planDays : state.planDays,
        planExerciseMutationLoading: false,
        planExerciseMutationError: null,
      }));
      return response;
    } catch (error) {
      set({
        planExerciseMutationLoading: false,
        planExerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deleteExerciseFromDay: async (planId, dayId, exId) => {
    const previousExercises = get().selectedPlanDayExercises;
    set({
      planExerciseMutationLoading: true,
      planExerciseMutationError: null,
      selectedPlanDayExercises: previousExercises.filter((item) => item.id !== Number(exId)),
      selectedPlanExerciseId: get().selectedPlanExerciseId === Number(exId) ? null : get().selectedPlanExerciseId,
      selectedPlanExerciseSets: get().selectedPlanExerciseId === Number(exId) ? [] : get().selectedPlanExerciseSets,
      planDays: withPlanDayExerciseCount(get().planDays, dayId, Math.max(0, previousExercises.filter((item) => item.id !== Number(exId)).length)),
    });

    try {
      const response = await deleteWorkoutPlanDayExerciseService(planId, dayId, exId);
      set({ planExerciseMutationLoading: false, planExerciseMutationError: null });
      return response;
    } catch (error) {
      set({
        selectedPlanDayExercises: previousExercises,
        planExerciseMutationLoading: false,
        planExerciseMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  fetchExerciseSets: async (planId, dayId, exId) => {
    set({
      planExerciseSetsLoading: true,
      planExerciseSetsError: null,
      selectedPlanExerciseId: exId,
      selectedPlanExerciseSets: [],
    });
    try {
      const result = await getWorkoutPlanDayExerciseSetsService(planId, dayId, exId);
      const sets = Array.isArray(result?.items) ? result.items : Array.isArray(result) ? result : [];
      set({
        selectedPlanExerciseSets: sets.sort((left, right) => sortByNumber(left, right, 'set_number')),
        planExerciseSetsLoading: false,
        planExerciseSetsError: null,
      });
      return result;
    } catch (error) {
      set({
        planExerciseSetsLoading: false,
        planExerciseSetsError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  addSetToExercise: async (planId, dayId, exId, payload) => {
    const previousSelectedExerciseId = get().selectedPlanExerciseId;
    set({ planSetMutationLoading: true, planSetMutationError: null });
    try {
      const response = await createWorkoutPlanDayExerciseSetService(planId, dayId, exId, payload);
      const setItem = response?.plan_day_exercise_set || response?.exercise_set || response?.set || null;
      if (setItem) {
        set((state) => ({
          selectedPlanExerciseSets: [...state.selectedPlanExerciseSets.filter((item) => item.id !== setItem.id), setItem].sort((left, right) => sortByNumber(left, right, 'set_number')),
          planSetMutationLoading: false,
          planSetMutationError: null,
        }));
        // Refetch exercises to update the summary with new set count
        await get().fetchDayExercises(planId, dayId);
        // Restore the selected exercise
        if (previousSelectedExerciseId) {
          set({ selectedPlanExerciseId: previousSelectedExerciseId });
        }
      } else {
        set({ planSetMutationLoading: false, planSetMutationError: null });
      }
      return response;
    } catch (error) {
      set({
        planSetMutationLoading: false,
        planSetMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateSet: async (planId, dayId, exId, setId, payload) => {
    const previousSelectedExerciseId = get().selectedPlanExerciseId;
    set({ planSetMutationLoading: true, planSetMutationError: null });
    try {
      const response = await updateWorkoutPlanDayExerciseSetService(planId, dayId, exId, setId, payload);
      const setItem = response?.plan_day_exercise_set || response?.exercise_set || response?.set || null;
      if (setItem) {
        set((state) => ({
          selectedPlanExerciseSets: state.selectedPlanExerciseSets
            .map((item) => (item.id === Number(setId) ? setItem : item))
            .sort((left, right) => sortByNumber(left, right, 'set_number')),
          planSetMutationLoading: false,
          planSetMutationError: null,
        }));
        // Refetch exercises to update the summary
        await get().fetchDayExercises(planId, dayId);
        // Restore the selected exercise
        if (previousSelectedExerciseId) {
          set({ selectedPlanExerciseId: previousSelectedExerciseId });
        }
      } else {
        set({ planSetMutationLoading: false, planSetMutationError: null });
      }
      return response;
    } catch (error) {
      set({
        planSetMutationLoading: false,
        planSetMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  patchSet: async (planId, dayId, exId, setId, payload) => {
    const previousSelectedExerciseId = get().selectedPlanExerciseId;
    set({ planSetMutationLoading: true, planSetMutationError: null });
    try {
      const response = await patchWorkoutPlanDayExerciseSetService(planId, dayId, exId, setId, payload);
      const setItem = response?.plan_day_exercise_set || response?.exercise_set || response?.set || null;
      if (setItem) {
        set((state) => ({
          selectedPlanExerciseSets: state.selectedPlanExerciseSets
            .map((item) => (item.id === Number(setId) ? setItem : item))
            .sort((left, right) => sortByNumber(left, right, 'set_number')),
          planSetMutationLoading: false,
          planSetMutationError: null,
        }));
        // Refetch exercises to update the summary
        await get().fetchDayExercises(planId, dayId);
        // Restore the selected exercise
        if (previousSelectedExerciseId) {
          set({ selectedPlanExerciseId: previousSelectedExerciseId });
        }
      } else {
        set({ planSetMutationLoading: false, planSetMutationError: null });
      }
      return response;
    } catch (error) {
      set({
        planSetMutationLoading: false,
        planSetMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  deleteSet: async (planId, dayId, exId, setId) => {
    const previousSets = get().selectedPlanExerciseSets;
    const previousSelectedExerciseId = get().selectedPlanExerciseId;
    set({
      planSetMutationLoading: true,
      planSetMutationError: null,
      selectedPlanExerciseSets: previousSets.filter((item) => item.id !== Number(setId)),
    });

    try {
      const response = await deleteWorkoutPlanDayExerciseSetService(planId, dayId, exId, setId);
      set({ planSetMutationLoading: false, planSetMutationError: null });
      // Refetch exercises to update the summary with new set count
      await get().fetchDayExercises(planId, dayId);
      // Restore the selected exercise
      if (previousSelectedExerciseId) {
        set({ selectedPlanExerciseId: previousSelectedExerciseId });
      }
      return response;
    } catch (error) {
      set({
        selectedPlanExerciseSets: previousSets,
        planSetMutationLoading: false,
        planSetMutationError: getApiErrorMessage(error),
      });
      throw error;
    }
  },
});
