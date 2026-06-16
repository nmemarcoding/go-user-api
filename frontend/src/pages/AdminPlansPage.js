import { useEffect, useMemo, useState } from 'react';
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
import AdminPlanList from '../components/admin/AdminPlanList';
import useAdminStore from '../store/adminStore';

const PAGE_SIZE = 20;

function matchesSearch(plan, searchTerm) {
  if (!searchTerm) {
    return true;
  }

  const haystack = [
    plan?.name,
    plan?.slug,
    plan?.category?.name,
    plan?.difficulty_level?.name,
    String(plan?.days_per_week || ''),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(searchTerm.toLowerCase());
}

function AdminPlansPage() {
  const navigate = useNavigate();
  const {
    plans,
    plansLoading,
    plansError,
    planMutationError,
    planMutationLoading,
    planCategories,
    planCategoriesLoading,
    difficultyLevels,
    fetchWorkoutPlans,
    fetchPlanCategories,
    fetchDifficultyLevels,
    deleteWorkoutPlan,
    patchWorkoutPlan,
    clearPlansError,
  } = useAdminStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [daysFilter, setDaysFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchWorkoutPlans(
      1,
      {
        category: categoryFilter,
        difficulty: difficultyFilter,
        active: activeFilter,
        daysPerWeek: daysFilter,
      },
      500
    ).catch(() => null);
    fetchPlanCategories().catch(() => null);
    fetchDifficultyLevels().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, categoryFilter, daysFilter, difficultyFilter, fetchDifficultyLevels, fetchPlanCategories, fetchWorkoutPlans]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, categoryFilter, difficultyFilter, activeFilter, daysFilter]);

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      if (!matchesSearch(plan, searchTerm)) {
        return false;
      }
      return true;
    });
  }, [plans, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredPlans.length / PAGE_SIZE));
  const visiblePlans = filteredPlans.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isEmpty = filteredPlans.length === 0 && !plansLoading;

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteWorkoutPlan(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      void error;
    }
  };

  const handleStatusChange = async (plan, isActive) => {
    if (!plan) {
      return;
    }

    try {
      await patchWorkoutPlan(plan.id, { is_active: Boolean(isActive) });
    } catch (error) {
      void error;
    }
  };

  if (plansLoading && plans.length === 0) {
    return <Loader label="Loading plans" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Plan Management"
        description="Create and organize workout plans, then build out days, exercises, and sets."
        action={
          <Button onClick={() => navigate('/admin/plans/create')}>
            Create Plan
          </Button>
        }
      />

      {plansError ? (
        <ErrorAlert
          title="Unable to load plans"
          description={plansError}
          onRetry={() => fetchWorkoutPlans(1, {}, 500).catch(() => null)}
        />
      ) : null}

      {planMutationError ? (
        <ErrorAlert
          title="Plan update failed"
          description={planMutationError}
          onRetry={() => clearPlansError()}
        />
      ) : null}

      <Card
        title="Filters"
        subtitle="Search by name or narrow the plan catalog with simple filters."
        contentClassName="space-y-4"
      >
        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_0.7fr_auto]">
          <Input
            id="admin-plan-search"
            label="Search"
            placeholder="Search plans"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Select
            id="admin-plan-category"
            label="Category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            disabled={planCategoriesLoading}
          >
            <option value="">All categories</option>
            {planCategories.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            id="admin-plan-difficulty"
            label="Difficulty"
            value={difficultyFilter}
            onChange={(event) => setDifficultyFilter(event.target.value)}
          >
            <option value="">All difficulty</option>
            {difficultyLevels.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            id="admin-plan-active"
            label="Status"
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <Select
            id="admin-plan-days"
            label="Days / week"
            value={daysFilter}
            onChange={(event) => setDaysFilter(event.target.value)}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5, 6, 7].map((dayCount) => (
              <option key={dayCount} value={String(dayCount)}>
                {dayCount}
              </option>
            ))}
          </Select>
          <div className="flex items-end">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
                setDifficultyFilter('');
                setActiveFilter('all');
                setDaysFilter('');
              }}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      {isEmpty ? (
        <EmptyState
          title="No plans found"
          message="Try a different search term or clear the filters."
          actionLabel="Create Plan"
          onAction={() => navigate('/admin/plans/create')}
        />
      ) : (
        <AdminPlanList
          plans={visiblePlans}
          difficultyLevels={difficultyLevels}
          loading={plansLoading || planMutationLoading}
          onEdit={(plan) => navigate(`/admin/plans/${plan.id}/edit`)}
          onBuilder={(plan) => navigate(`/admin/plans/${plan.id}/builder`)}
          onDelete={(plan) => setDeleteTarget(plan)}
          onStatusChange={handleStatusChange}
        />
      )}

      <div className="flex flex-col gap-4 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-text-secondary">
          Showing {visiblePlans.length} of {filteredPlans.length} plans
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : 'Delete plan'}
        description="This will remove the plan and its built structure."
        confirmLabel="Delete plan"
        cancelLabel="Cancel"
        tone="danger"
      >
        {deleteTarget ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-text-primary">{deleteTarget.name}</p>
            <p className="text-sm text-text-secondary">
              {deleteTarget.category?.name || 'Any category'} · {deleteTarget.days_per_week} days/week
            </p>
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

export default AdminPlansPage;
