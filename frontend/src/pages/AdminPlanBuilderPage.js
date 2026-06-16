import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import PageHeader from '../components/layout/PageHeader';
import AdminPlanDaysList from '../components/admin/AdminPlanDaysList';
import AdminPlanDayManagerModal from '../components/admin/AdminPlanDayManagerModal';
import AdminExercisePickerModal from '../components/admin/AdminExercisePickerModal';
import AdminPlanExerciseSetConfigurator from '../components/admin/AdminPlanExerciseSetConfigurator';
import AdminPlanSetEditorModal from '../components/admin/AdminPlanSetEditorModal';
import { formatPlanExerciseSummary, formatPlanSetSummary } from '../utils/plans';
import useAdminStore from '../store/adminStore';
import useToastStore from '../store/toastStore';
import { useExerciseCatalog } from '../hooks/useExerciseCatalog';

function AdminPlanBuilderPage() {
  const navigate = useNavigate();
  const { planId } = useParams();
  const addToast = useToastStore((state) => state.addToast);

  const {
    currentPlan,
    planDays,
    selectedPlanDayId,
    selectedPlanDayExercises,
    selectedPlanExerciseId,
    selectedPlanExerciseSets,
    plansLoading,
    plansError,
    planDaysLoading,
    planDaysError,
    planDayMutationLoading,
    planDayMutationError,
    planExercisesLoading,
    planExercisesError,
    planExerciseMutationError,
    planExerciseSetsLoading,
    planExerciseSetsError,
    planSetMutationLoading,
    planSetMutationError,
    fetchWorkoutPlan,
    clearCurrentPlan,
    fetchPlanDays,
    selectPlanDay,
    addPlanDay,
    updatePlanDay,
    fetchDayExercises,
    selectPlanExercise,
    addExerciseToDay,
    deleteExerciseFromDay,
    fetchExerciseSets,
    addSetToExercise,
    updateSet,
    deleteSet,
    fetchExerciseReferenceData,
  } = useAdminStore();

  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [editingDay, setEditingDay] = useState(null);
  const [exercisePickerOpen, setExercisePickerOpen] = useState(false);
  const [exerciseDeleteTarget, setExerciseDeleteTarget] = useState(null);
  const [setDeleteTarget, setSetDeleteTarget] = useState(null);
  const [setEditorOpen, setSetEditorOpen] = useState(false);
  const [setEditorMode, setSetEditorMode] = useState('create');
  const [editingSet, setEditingSet] = useState(null);
  const autoCreateDaysInFlight = useRef(false);
  const autoCreateDaysCompletedForPlan = useRef(null);

  const {
    items: exercisePickerItems,
    loading: exerciseCatalogLoading,
    error: exerciseCatalogError,
    reload: reloadExerciseCatalog,
  } = useExerciseCatalog();

  useEffect(() => {
    fetchWorkoutPlan(planId).catch(() => null);
    fetchPlanDays(planId).catch(() => null);
    fetchExerciseReferenceData().catch(() => null);

    return () => {
      clearCurrentPlan();
    };
  }, [clearCurrentPlan, fetchExerciseReferenceData, fetchPlanDays, fetchWorkoutPlan, planId]);

  useEffect(() => {
    if (selectedPlanDayId) {
      fetchDayExercises(planId, selectedPlanDayId).catch(() => null);
    }
  }, [fetchDayExercises, planId, selectedPlanDayId]);

  useEffect(() => {
    if (selectedPlanDayExercises.length === 0) {
      selectPlanExercise(null);
      return;
    }

    const nextSelectedExercise =
      selectedPlanDayExercises.find((exercise) => exercise.id === selectedPlanExerciseId) || selectedPlanDayExercises[0];

    if (nextSelectedExercise?.id !== selectedPlanExerciseId) {
      selectPlanExercise(nextSelectedExercise?.id || null);
    }
  }, [selectedPlanDayExercises, selectedPlanExerciseId, selectPlanExercise]);

  useEffect(() => {
    if (selectedPlanDayId && selectedPlanExerciseId) {
      fetchExerciseSets(planId, selectedPlanDayId, selectedPlanExerciseId).catch(() => null);
    }
  }, [fetchExerciseSets, planId, selectedPlanDayId, selectedPlanExerciseId]);

  useEffect(() => {
    if (!currentPlan?.days_per_week || planDaysLoading || planDays.length >= currentPlan.days_per_week) {
      return;
    }

    if (autoCreateDaysInFlight.current || autoCreateDaysCompletedForPlan.current === planId) {
      return;
    }

    const autoCreateMissingDays = async () => {
      autoCreateDaysInFlight.current = true;
      const currentDayCount = planDays.length;
      const requiredDayCount = currentPlan.days_per_week;
      let createdAllDays = true;

      try {
        for (let i = currentDayCount + 1; i <= requiredDayCount; i += 1) {
          try {
            await addPlanDay(planId, {
              day_number: i,
              title: `Day ${i}`,
              description: '',
            });
          } catch (error) {
            console.error(`Failed to auto-create day ${i}:`, error);
            createdAllDays = false;
            break;
          }
        }
        if (createdAllDays) {
          autoCreateDaysCompletedForPlan.current = planId;
        }
      } finally {
        autoCreateDaysInFlight.current = false;
      }
    };

    autoCreateMissingDays().catch(() => null);
  }, [currentPlan?.days_per_week, planDays.length, planDaysLoading, addPlanDay, planId]);

  const selectedDay = useMemo(
    () => planDays.find((day) => day.id === selectedPlanDayId) || null,
    [planDays, selectedPlanDayId]
  );

  const selectedExercise = useMemo(
    () => selectedPlanDayExercises.find((exercise) => exercise.id === selectedPlanExerciseId) || null,
    [selectedPlanDayExercises, selectedPlanExerciseId]
  );

  const nextSetNumber = useMemo(() => {
    if (selectedPlanExerciseSets.length === 0) {
      return 1;
    }

    const highestSetNumber = selectedPlanExerciseSets.reduce(
      (highest, setItem) => Math.max(highest, Number(setItem?.set_number || 0)),
      0
    );

    return highestSetNumber + 1;
  }, [selectedPlanExerciseSets]);

  const planDayLimit = useMemo(() => {
    const configuredLimit = Number(currentPlan?.days_per_week || 0);
    return configuredLimit > 0 ? configuredLimit : 7;
  }, [currentPlan?.days_per_week]);

  const nextDayNumber = useMemo(() => {
    const usedDayNumbers = new Set(planDays.map((day) => Number(day?.day_number || 0)).filter((dayNumber) => dayNumber > 0));

    for (let dayNumber = 1; dayNumber <= planDayLimit; dayNumber += 1) {
      if (!usedDayNumbers.has(dayNumber)) {
        return dayNumber;
      }
    }

    return null;
  }, [planDayLimit, planDays]);

  const canAddDay = Boolean(nextDayNumber);

  const handleOpenExercisePicker = () => {
    setExercisePickerOpen(true);
  };

  const handleEditDay = (day) => {
    setEditingDay(day);
    setDayModalOpen(true);
  };

  const handleSubmitDay = async (payload) => {
    if (editingDay) {
      await updatePlanDay(planId, editingDay.id, payload);
      setEditingDay(null);
    } else {
      await addPlanDay(planId, payload);
    }
    setDayModalOpen(false);
  };

  const handleAddExercise = async (exercise, orderIndex) => {
    if (!selectedDay) {
      return;
    }

    const nextOrderIndex = orderIndex || ((selectedPlanDayExercises.length || 0) + 1);
    await addExerciseToDay(planId, selectedDay.id, {
      exercise_id: exercise.id,
      order_index: nextOrderIndex,
    });
  };

  const handleAddSet = () => {
    setSetEditorMode('create');
    setEditingSet(null);
    setSetEditorOpen(true);
  };

  const handleEditSet = (setItem) => {
    setSetEditorMode('edit');
    setEditingSet(setItem);
    setSetEditorOpen(true);
  };

  const handleSubmitSet = async (payload) => {
    if (!selectedDay || !selectedExercise) {
      return;
    }

    if (setEditorMode === 'edit' && editingSet) {
      await updateSet(planId, selectedDay.id, selectedExercise.id, editingSet.id, payload);
    } else {
      await addSetToExercise(planId, selectedDay.id, selectedExercise.id, payload);
    }

    setSetEditorOpen(false);
  };

  const handleDeleteExercise = async () => {
    if (!selectedDay || !exerciseDeleteTarget) {
      return;
    }

    try {
      await deleteExerciseFromDay(planId, selectedDay.id, exerciseDeleteTarget.id);
      setExerciseDeleteTarget(null);
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to delete exercise';
      addToast('error', 'Delete Failed', message);
    }
  };

  const handleDeleteSet = async () => {
    if (!selectedDay || !selectedExercise || !setDeleteTarget) {
      return;
    }

    try {
      await deleteSet(planId, selectedDay.id, selectedExercise.id, setDeleteTarget.id);
      setSetDeleteTarget(null);
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to delete set';
      addToast('error', 'Delete Failed', message);
    }
  };

  if (plansLoading && !currentPlan) {
    return <Loader label="Loading plan builder" />;
  }

  if (plansError && !currentPlan) {
    return <ErrorAlert title="Unable to load plan" description={plansError} onRetry={() => fetchWorkoutPlan(planId)} />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title={currentPlan?.name || 'Plan Builder'}
        description="Build the day, exercise, and set structure the way users will see it in the app."
        action={
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => navigate(`/admin/plans/${planId}/preview`)}>
              Preview
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/plans')}>
              Back to plans
            </Button>
          </div>
        }
      />

      {planDayMutationError ? (
        <ErrorAlert title="Day update failed" description={planDayMutationError} onRetry={() => fetchPlanDays(planId).catch(() => null)} />
      ) : null}
      {planDaysError ? (
        <ErrorAlert title="Unable to load days" description={planDaysError} onRetry={() => fetchPlanDays(planId).catch(() => null)} />
      ) : null}
      {planExerciseMutationError ? (
        <ErrorAlert title="Exercise update failed" description={planExerciseMutationError} onRetry={() => fetchDayExercises(planId, selectedPlanDayId).catch(() => null)} />
      ) : null}
      {planExercisesError ? (
        <ErrorAlert title="Unable to load exercises" description={planExercisesError} onRetry={() => selectedPlanDayId && fetchDayExercises(planId, selectedPlanDayId).catch(() => null)} />
      ) : null}
      {planSetMutationError ? (
        <ErrorAlert title="Set update failed" description={planSetMutationError} onRetry={() => fetchExerciseSets(planId, selectedPlanDayId, selectedPlanExerciseId).catch(() => null)} />
      ) : null}
      {planExerciseSetsError ? (
        <ErrorAlert title="Unable to load sets" description={planExerciseSetsError} onRetry={() => selectedPlanDayId && selectedPlanExerciseId && fetchExerciseSets(planId, selectedPlanDayId, selectedPlanExerciseId).catch(() => null)} />
      ) : null}
      {exerciseCatalogError ? (
        <ErrorAlert
          title="Exercise catalog unavailable"
          description={exerciseCatalogError}
          onRetry={reloadExerciseCatalog}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <AdminPlanDaysList
          days={planDays}
          selectedDayId={selectedPlanDayId}
          loading={planDaysLoading}
          onSelectDay={(dayId) => {
            selectPlanDay(dayId);
            selectPlanExercise(null);
          }}
          onEditDay={handleEditDay}
        />

        <div className="space-y-6">
          <Card
            title={selectedDay ? `Day ${selectedDay.day_number}: ${selectedDay.title || 'Untitled day'}` : 'Selected day'}
            subtitle={selectedDay?.description || 'Choose a day on the left to manage its exercises.'}
            action={
              <div className="grid gap-3 sm:flex sm:flex-wrap">
                <Button variant="secondary" onClick={() => navigate(`/admin/plans/${planId}/edit`)} className="w-full sm:w-auto">
                  Edit plan
                </Button>
                <Button onClick={() => handleOpenExercisePicker()} disabled={!selectedDay} className="w-full sm:w-auto">
                  Add Exercise
                </Button>
              </div>
            }
            contentClassName="space-y-4"
          >
            {selectedDay ? (
              <>
                <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                  <span>{selectedPlanDayExercises.length} exercises</span>
                  <span>•</span>
                  <span>{selectedDay.day_number} / {currentPlan?.days_per_week || planDays.length || 0} days</span>
                </div>

                {planExercisesLoading && selectedPlanDayExercises.length === 0 ? (
                  <Loader label="Loading exercises" />
                ) : planExercisesError && selectedPlanDayExercises.length === 0 ? (
                  <ErrorAlert title="Unable to load exercises" description={planExercisesError} onRetry={() => fetchDayExercises(planId, selectedDay.id)} />
                ) : selectedPlanDayExercises.length === 0 ? (
                  <EmptyState
                    title="No exercises yet"
                    message="Add the first exercise to start building this training day."
                    actionLabel="Add Exercise"
                    onAction={() => handleOpenExercisePicker()}
                  />
                ) : (
                  <div className="grid gap-3">
                    {selectedPlanDayExercises.map((exercise) => {
                      const isSelected = exercise.id === selectedPlanExerciseId;
                      const summary = formatPlanExerciseSummary(exercise);

                      return (
                        <div
                          key={exercise.id}
                          onClick={() => selectPlanExercise(exercise.id)}
                          className={`rounded-2xl border px-4 py-4 text-left transition cursor-pointer ${
                            isSelected ? 'border-brand-400 bg-brand-50' : 'border-border bg-background hover:bg-surfaceMuted'
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 space-y-1">
                              <p className="truncate text-base font-semibold text-text-primary">{exercise.exercise?.name || exercise.name}</p>
                              <p className="text-sm text-text-secondary">{summary}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="secondary"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  selectPlanExercise(exercise.id);
                                }}
                              >
                                Sets
                              </Button>
                              <Button
                                variant="danger"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setExerciseDeleteTarget(exercise);
                                }}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                title="No day selected"
                message="Choose a day from the sidebar to continue."
              />
            )}
          </Card>

          <AdminPlanExerciseSetConfigurator
            exercise={selectedExercise}
            sets={selectedPlanExerciseSets}
            loading={planExerciseSetsLoading}
            onAddSet={handleAddSet}
            onEditSet={handleEditSet}
            onDeleteSet={setSetDeleteTarget}
          />
        </div>
      </div>

      <AdminPlanDayManagerModal
        isOpen={dayModalOpen}
        day={editingDay}
        nextDayNumber={nextDayNumber}
        canAddDay={canAddDay}
        dayLimit={planDayLimit}
        onClose={() => {
          setDayModalOpen(false);
          setEditingDay(null);
        }}
        onSubmit={handleSubmitDay}
        loading={planDayMutationLoading}
      />

      <AdminExercisePickerModal
        isOpen={exercisePickerOpen}
        exercises={exercisePickerItems}
        onClose={() => setExercisePickerOpen(false)}
        onSelect={handleAddExercise}
        loading={exerciseCatalogLoading}
        selectedExerciseIds={selectedPlanDayExercises.map((exercise) => exercise.exercise?.id || exercise.exercise_id || exercise.id)}
        currentExerciseCount={selectedPlanDayExercises.length}
      />

      <AdminPlanSetEditorModal
        isOpen={setEditorOpen}
        mode={setEditorMode}
        setItem={editingSet}
        nextSetNumber={nextSetNumber}
        onClose={() => setSetEditorOpen(false)}
        onSubmit={handleSubmitSet}
        loading={planSetMutationLoading}
      />

      <ConfirmDialog
        isOpen={Boolean(exerciseDeleteTarget)}
        onClose={() => setExerciseDeleteTarget(null)}
        onConfirm={handleDeleteExercise}
        title={exerciseDeleteTarget ? `Delete ${exerciseDeleteTarget.exercise?.name || exerciseDeleteTarget.name}?` : 'Delete exercise'}
        description="This removes the exercise from the selected day."
        confirmLabel="Delete exercise"
        cancelLabel="Cancel"
        tone="danger"
      >
        {exerciseDeleteTarget ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-text-primary">
              {exerciseDeleteTarget.exercise?.name || exerciseDeleteTarget.name}
            </p>
            <p className="text-sm text-text-secondary">{formatPlanExerciseSummary(exerciseDeleteTarget)}</p>
          </div>
        ) : null}
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={Boolean(setDeleteTarget)}
        onClose={() => setSetDeleteTarget(null)}
        onConfirm={handleDeleteSet}
        title={setDeleteTarget ? `Delete set ${setDeleteTarget.set_number}?` : 'Delete set'}
        description="This removes the set from the selected exercise."
        confirmLabel="Delete set"
        cancelLabel="Cancel"
        tone="danger"
      >
        {setDeleteTarget ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-text-primary">Set {setDeleteTarget.set_number}</p>
            <p className="text-sm text-text-secondary">{formatPlanSetSummary(setDeleteTarget)}</p>
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

export default AdminPlanBuilderPage;
