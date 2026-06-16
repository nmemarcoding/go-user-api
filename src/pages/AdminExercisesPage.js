import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import PageHeader from '../components/layout/PageHeader';
import AdminExerciseList from '../components/admin/AdminExerciseList';
import useAdminStore from '../store/adminStore';

const FILTER_OPTIONS = {
  active: [
    { value: 'all', label: 'All status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ],
};

function AdminExercisesPage() {
  const navigate = useNavigate();
  const {
    exercises,
    exercisesLoading,
    exercisesError,
    exercisesPagination,
    exercisesFilters,
    muscleGroups,
    equipmentTypes,
    difficultyLevels,
    exerciseMutationError,
    fetchExercises,
    setExercisesFilter,
    clearExercisesFilters,
    deleteExercise,
    fetchExerciseReferenceData,
    clearExercisesError,
  } = useAdminStore();

  const [searchTerm, setSearchTerm] = useState(exercisesFilters.search || '');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pageSize] = useState(20);

  useEffect(() => {
    fetchExercises(1, exercisesFilters, pageSize).catch(() => null);
    fetchExerciseReferenceData().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchTerm !== exercisesFilters.search) {
        setExercisesFilter('search', searchTerm);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchTerm, setExercisesFilter, exercisesFilters.search]);

  const handlePageChange = (nextPage) => {
    fetchExercises(nextPage, exercisesFilters, pageSize).catch(() => null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteExercise(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      void error;
    }
  };

  const isEmpty = exercises.length === 0 && !exercisesLoading;

  if (exercisesLoading && exercises.length === 0) {
    return <Loader label="Loading exercises" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Exercise Management"
        description="Create, edit, and organize the exercise catalog used across the app."
        action={
          <Button onClick={() => navigate('/admin/exercises/create')}>
            Create Exercise
          </Button>
        }
      />

      {exercisesError ? (
        <ErrorAlert
          title="Unable to load exercises"
          description={exercisesError}
          onRetry={() => fetchExercises(1, exercisesFilters, pageSize)}
        />
      ) : null}

      {exerciseMutationError ? (
        <ErrorAlert
          title="Exercise update failed"
          description={exerciseMutationError}
          onRetry={() => clearExercisesError()}
        />
      ) : null}

      <Card>
        <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr_0.8fr_0.8fr_0.8fr_auto]">
          <Input
            id="admin-exercise-search"
            label="Search"
            placeholder="Search exercises"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Select
            id="admin-exercise-muscle-group"
            label="Muscle group"
            value={exercisesFilters.muscleGroup || ''}
            onChange={(event) => setExercisesFilter('muscleGroup', event.target.value)}
          >
            <option value="">All muscle groups</option>
            {muscleGroups.map((group) => (
              <option key={group.id} value={String(group.id)}>
                {group.name}
              </option>
            ))}
          </Select>
          <Select
            id="admin-exercise-equipment"
            label="Equipment"
            value={exercisesFilters.equipmentType || ''}
            onChange={(event) => setExercisesFilter('equipmentType', event.target.value)}
          >
            <option value="">All equipment</option>
            {equipmentTypes.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            id="admin-exercise-difficulty"
            label="Difficulty"
            value={exercisesFilters.difficulty || ''}
            onChange={(event) => setExercisesFilter('difficulty', event.target.value)}
          >
            <option value="">All difficulty</option>
            {difficultyLevels.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            id="admin-exercise-active"
            label="Active status"
            value={exercisesFilters.active || 'all'}
            onChange={(event) => setExercisesFilter('active', event.target.value)}
          >
            {FILTER_OPTIONS.active.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <div className="flex items-end">
            <Button variant="secondary" fullWidth onClick={() => {
              setSearchTerm('');
              clearExercisesFilters().catch(() => null);
            }}>
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {!exercisesLoading && isEmpty ? (
          <EmptyState
            title="No exercises found"
            message="Try a different search term or remove some filters."
            actionLabel="Create Exercise"
            onAction={() => navigate('/admin/exercises/create')}
          />
        ) : null}

        {exercises.length > 0 ? (
          <AdminExerciseList
            exercises={exercises}
            loading={exercisesLoading}
            muscleGroups={muscleGroups}
            equipmentTypes={equipmentTypes}
            difficultyLevels={difficultyLevels}
            onEdit={(exercise) => navigate(`/admin/exercises/${exercise.id}/edit`)}
            onDelete={(exercise) => setDeleteTarget(exercise)}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-4 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-text-secondary">
          Page {exercisesPagination.currentPage} of {exercisesPagination.totalPages} · {exercisesPagination.totalRecords} total
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => handlePageChange(Math.max(1, exercisesPagination.currentPage - 1))}
            disabled={exercisesPagination.currentPage <= 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => handlePageChange(Math.min(exercisesPagination.totalPages, exercisesPagination.currentPage + 1))}
            disabled={exercisesPagination.currentPage >= exercisesPagination.totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : 'Delete exercise'}
        description="Are you sure you want to delete this exercise? This action cannot be undone."
        confirmLabel="Delete exercise"
        cancelLabel="Cancel"
        tone="danger"
      >
        {deleteTarget ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-text-primary">{deleteTarget.name}</p>
            <p className="text-sm text-text-secondary">{deleteTarget.primary_muscle_group?.name || 'Any muscle group'}</p>
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

export default AdminExercisesPage;
