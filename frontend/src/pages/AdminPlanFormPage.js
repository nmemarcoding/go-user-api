import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import PageHeader from '../components/layout/PageHeader';
import AdminPlanForm from '../components/admin/AdminPlanForm';
import useAdminStore from '../store/adminStore';
import {
  getPlanFormErrors,
  normalizePlanPayload,
  slugifyPlanName,
  toPlanFormValues,
} from '../utils/plans';

const EMPTY_VALUES = toPlanFormValues(null);

function AdminPlanFormPage() {
  const navigate = useNavigate();
  const { planId } = useParams();
  const isEditMode = Boolean(planId);

  const {
    currentPlan,
    plans,
    plansLoading,
    plansError,
    planMutationLoading,
    planMutationError,
    fetchWorkoutPlan,
    clearCurrentPlan,
    fetchWorkoutPlans,
    fetchPlanCategories,
    fetchDifficultyLevels,
    createWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    clearPlansError,
  } = useAdminStore();

  const [values, setValues] = useState(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    fetchPlanCategories().catch(() => null);
    fetchDifficultyLevels().catch(() => null);
    fetchWorkoutPlans(1, {}, 500).catch(() => null);
  }, [fetchDifficultyLevels, fetchPlanCategories, fetchWorkoutPlans]);

  useEffect(() => {
    if (!isEditMode) {
      clearCurrentPlan();
      setValues(EMPTY_VALUES);
      setSlugTouched(false);
      return undefined;
    }

    fetchWorkoutPlan(planId).catch(() => null);
    return () => {
      clearCurrentPlan();
    };
  }, [clearCurrentPlan, fetchWorkoutPlan, isEditMode, planId]);

  useEffect(() => {
    if (isEditMode && currentPlan) {
      setValues(toPlanFormValues(currentPlan));
      setSlugTouched(true);
    }
  }, [currentPlan, isEditMode]);

  const existingSlugs = useMemo(
    () => plans.filter((plan) => plan.id !== Number(planId)).map((plan) => String(plan.slug || '').toLowerCase()),
    [plans, planId]
  );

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

      nextErrors[key] = message;
    });

    setFieldErrors((current) => ({ ...current, ...nextErrors }));
  };

  const handleChange = (key, value) => {
    if (key === 'slug') {
      setSlugTouched(true);
    }

    setValues((current) => {
      if (key === 'name') {
        const nextName = String(value || '');
        const nextSlug = slugTouched ? current.slug : slugifyPlanName(nextName);
        return {
          ...current,
          name: nextName,
          slug: nextSlug,
        };
      }

      return {
        ...current,
        [key]: value,
      };
    });

    setFieldErrors((current) => ({ ...current, [key]: null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitMessage('');

    const validationErrors = getPlanFormErrors(values, {
      existingSlugs,
      isEditMode,
    });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    const payload = normalizePlanPayload(values);

    try {
      if (isEditMode) {
        await updateWorkoutPlan(planId, payload);
        setSubmitMessage('Plan updated successfully.');
      } else {
        const response = await createWorkoutPlan(payload);
        const createdPlan = response?.plan || response || null;
        setSubmitMessage('Plan created successfully.');

        window.setTimeout(() => {
          if (createdPlan?.id) {
            navigate(`/admin/plans/${createdPlan.id}/builder`, { replace: true });
          } else {
            navigate('/admin/plans', { replace: true });
          }
        }, 800);
        return;
      }

      window.setTimeout(() => {
        navigate('/admin/plans', { replace: true });
      }, 800);
    } catch (error) {
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors) {
        applyServerErrors(apiErrors);
      }
      setFieldErrors((current) => ({
        ...current,
        form: error?.response?.data?.message || error?.message || 'Unable to save plan.',
      }));
    }
  };

  const handleDelete = async () => {
    if (!planId) {
      return;
    }

    try {
      await deleteWorkoutPlan(planId);
      setDeleteOpen(false);
      navigate('/admin/plans', { replace: true });
    } catch (error) {
      setFieldErrors((current) => ({
        ...current,
        form: error?.message || 'Unable to delete plan.',
      }));
    }
  };

  if (isEditMode && (plansLoading && !currentPlan)) {
    return <Loader label="Loading plan" />;
  }

  if (isEditMode && plansError && !currentPlan) {
    return <ErrorAlert title="Unable to load plan" description={plansError} onRetry={() => fetchWorkoutPlan(planId)} />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title={isEditMode ? 'Edit Plan' : 'Create Plan'}
        description="Define the plan basics first, then use the builder to add days, exercises, and sets."
        action={
          <Button variant="secondary" onClick={() => navigate('/admin/plans')}>
            Back to plans
          </Button>
        }
      />

      {planMutationError ? (
        <ErrorAlert
          title="Plan save failed"
          description={planMutationError}
          onRetry={() => clearPlansError()}
        />
      ) : null}

      {fieldErrors.form ? (
        <ErrorAlert
          title="Unable to save plan"
          description={fieldErrors.form}
          onRetry={() => setFieldErrors((current) => ({ ...current, form: null }))}
        />
      ) : null}

      {submitMessage ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-medium text-emerald-900 shadow-sm">
          {submitMessage}
        </div>
      ) : null}

      <AdminPlanForm
        mode={isEditMode ? 'edit' : 'create'}
        values={values}
        errors={fieldErrors}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/plans')}
        onDelete={isEditMode ? () => setDeleteOpen(true) : null}
        isSubmitting={planMutationLoading}
        loading={plansLoading}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title={currentPlan ? `Delete ${currentPlan.name}?` : 'Delete plan'}
        description="This action cannot be undone."
        confirmLabel="Delete plan"
        cancelLabel="Cancel"
        tone="danger"
      >
        {currentPlan ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-text-primary">{currentPlan.name}</p>
            <p className="text-sm text-text-secondary">
              {currentPlan.category?.name || 'Any category'} · {currentPlan.days_per_week} days/week
            </p>
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

export default AdminPlanFormPage;
