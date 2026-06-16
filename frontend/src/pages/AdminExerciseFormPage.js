import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';
import EmptyState from '../components/feedback/EmptyState';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import PageHeader from '../components/layout/PageHeader';
import AdminExerciseForm from '../components/admin/AdminExerciseForm';
import AdminExerciseMediaManager from '../components/admin/AdminExerciseMediaManager';
import useAdminStore from '../store/adminStore';
import { getExerciseFormErrors, normalizeExercisePayload, slugifyExerciseName } from '../utils/exercises';

const EMPTY_VALUES = {
  name: '',
  slug: '',
  primary_muscle_group_id: '',
  equipment_type_id: '',
  difficulty_level_id: '',
  description: '',
  instructions: '',
  is_active: true,
};

const toFormValues = (exercise) => ({
  name: exercise?.name || '',
  slug: exercise?.slug || '',
  primary_muscle_group_id: exercise?.primary_muscle_group_id ? String(exercise.primary_muscle_group_id) : '',
  equipment_type_id: exercise?.equipment_type_id ? String(exercise.equipment_type_id) : '',
  difficulty_level_id: exercise?.difficulty_level_id ? String(exercise.difficulty_level_id) : '',
  description: exercise?.description || '',
  instructions: exercise?.instructions || '',
  is_active: Boolean(exercise?.is_active ?? true),
});

function AdminExerciseFormPage() {
  const navigate = useNavigate();
  const params = useParams();
  const exerciseId = params.exerciseId ? Number(params.exerciseId) : null;
  const isEditMode = Boolean(exerciseId);

  const {
    selectedExercise,
    exercises,
    exercisesLoading,
    exercisesError,
    exerciseMutationLoading,
    exerciseMutationError,
    exerciseMediaLoading,
    exerciseMediaError,
    referenceDataLoading,
    fetchExerciseDetail,
    clearSelectedExercise,
    fetchExerciseReferenceData,
    createExercise,
    updateExercise,
    deleteExercise,
    addExerciseMedia,
    deleteExerciseMedia,
  } = useAdminStore();

  const [values, setValues] = useState(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    fetchExerciseReferenceData().catch(() => null);
  }, [fetchExerciseReferenceData]);

  useEffect(() => {
    if (!isEditMode) {
      clearSelectedExercise();
      setValues(EMPTY_VALUES);
      return;
    }

    fetchExerciseDetail(exerciseId).catch(() => null);
    return () => {
      clearSelectedExercise();
    };
  }, [clearSelectedExercise, exerciseId, fetchExerciseDetail, isEditMode]);

  useEffect(() => {
    if (isEditMode && selectedExercise) {
      setValues(toFormValues(selectedExercise));
    }
  }, [isEditMode, selectedExercise]);

  const existingSlugs = useMemo(
    () => exercises.filter((exercise) => exercise.id !== exerciseId).map((exercise) => String(exercise.slug || '').toLowerCase()),
    [exercises, exerciseId]
  );

  const handleChange = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: null }));
  };

  const applyServerErrors = (errors) => {
    if (!errors || typeof errors !== 'object') {
      return;
    }

    const nextErrors = {};
    Object.entries(errors).forEach(([key, value]) => {
      const message = Array.isArray(value) ? value[0] : String(value || '');
      if (!message) {
        return;
      }

      if (key === 'primary_muscle_group_id') {
        nextErrors.primary_muscle_group_id = message;
      } else if (key === 'equipment_type_id') {
        nextErrors.equipment_type_id = message;
      } else if (key === 'difficulty_level_id') {
        nextErrors.difficulty_level_id = message;
      } else {
        nextErrors[key] = message;
      }
    });

    setFieldErrors((current) => ({ ...current, ...nextErrors }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitMessage('');

    const validationErrors = getExerciseFormErrors(values, {
      existingSlugs,
    });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    const payload = normalizeExercisePayload(values);

    try {
      if (isEditMode) {
        await updateExercise(exerciseId, payload);
        setSubmitMessage('Exercise updated successfully.');
      } else {
        await createExercise(payload);
        setSubmitMessage('Exercise created successfully.');
      }

      window.setTimeout(() => {
        navigate('/admin/exercises', { replace: true });
      }, 750);
    } catch (error) {
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors) {
        applyServerErrors(apiErrors);
      }
      setFieldErrors((current) => ({
        ...current,
        form: error?.response?.data?.message || error?.message || 'Unable to save exercise.',
      }));
    }
  };

  const handleExerciseChange = (key, value) => {
    if (key === 'name') {
      const nextName = String(value || '');
      setValues((current) => {
        const currentSlug = String(current.slug || '');
        const guessedSlug = slugifyExerciseName(nextName);
        const shouldMirrorSlug = !currentSlug || currentSlug === slugifyExerciseName(current.name || '');

        return {
          ...current,
          name: nextName,
          slug: shouldMirrorSlug ? guessedSlug : current.slug,
        };
      });
      setFieldErrors((current) => ({ ...current, name: null, slug: null }));
      return;
    }

    handleChange(key, value);
  };

  const handleDelete = async () => {
    if (!exerciseId) {
      return;
    }

    try {
      await deleteExercise(exerciseId);
      setDeleteOpen(false);
      navigate('/admin/exercises', { replace: true });
    } catch (error) {
      setFieldErrors((current) => ({
        ...current,
        form: error?.message || 'Unable to delete exercise.',
      }));
    }
  };

  const mediaSection = isEditMode ? (
    <AdminExerciseMediaManager
      media={selectedExercise?.media || []}
      loading={exerciseMediaLoading}
      error={exerciseMediaError}
      onAddMedia={(payload) => addExerciseMedia(exerciseId, payload)}
      onDeleteMedia={(media) => deleteExerciseMedia(exerciseId, media.id)}
    />
  ) : (
    <Card title="Media" subtitle="Save the exercise first to manage uploaded media.">
      <EmptyState
        title="Save first"
        message="Exercise media needs a saved exercise record before media URLs can be attached."
      />
    </Card>
  );

  if ((isEditMode && exercisesLoading && !selectedExercise) || referenceDataLoading) {
    return <Loader label="Loading exercise" />;
  }

  if (isEditMode && exercisesError && !selectedExercise) {
    return <ErrorAlert title="Unable to load exercise" description={exercisesError} onRetry={() => fetchExerciseDetail(exerciseId)} />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title={isEditMode ? 'Edit Exercise' : 'Create Exercise'}
        description="Keep this form simple and explicit so editors can maintain the catalog quickly."
        action={
          <Button variant="secondary" onClick={() => navigate('/admin/exercises')}>
            Back to exercises
          </Button>
        }
      />

      {exerciseMutationError ? (
        <ErrorAlert
          title="Exercise save failed"
          description={exerciseMutationError}
          onRetry={() => {
            if (isEditMode) {
              fetchExerciseDetail(exerciseId).catch(() => null);
            }
          }}
        />
      ) : null}

      {fieldErrors.form ? (
        <ErrorAlert title="Unable to save exercise" description={fieldErrors.form} onRetry={() => setFieldErrors((current) => ({ ...current, form: null }))} />
      ) : null}

      {submitMessage ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-medium text-emerald-900 shadow-sm">
          {submitMessage}
        </div>
      ) : null}

      <AdminExerciseForm
        mode={isEditMode ? 'edit' : 'create'}
        values={values}
        errors={fieldErrors}
        loading={exerciseMutationLoading}
        isSubmitting={exerciseMutationLoading}
        onChange={handleExerciseChange}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/exercises')}
        onDelete={isEditMode ? () => setDeleteOpen(true) : null}
        mediaSection={mediaSection}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title={selectedExercise ? `Delete ${selectedExercise.name}?` : 'Delete exercise'}
        description="Are you sure you want to delete this exercise? This action cannot be undone."
        confirmLabel="Delete exercise"
        cancelLabel="Cancel"
        tone="danger"
      />
    </div>
  );
}

export default AdminExerciseFormPage;
