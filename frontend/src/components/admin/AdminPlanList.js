import Button from '../ui/Button';
import Select from '../forms/Select';
import AdminTable from './AdminTable';
import { classNames } from '../../utils/classNames';

function PlanAvatar({ plan }) {
  return (
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-background text-xs font-black uppercase tracking-[0.24em] text-brand-500">
      {String(plan?.category?.code || plan?.category?.name || 'PL').slice(0, 3)}
    </div>
  );
}

function MetaLine({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-text-muted">{label}</span>
      <span className="font-medium text-text-primary">{value || 'Any'}</span>
    </div>
  );
}

function getStatusSelectClassName(isActive) {
  return isActive
    ? 'min-w-[8.5rem] border-emerald-200 bg-emerald-50 text-emerald-800 shadow-none text-xs font-bold uppercase tracking-[0.2em]'
    : 'min-w-[8.5rem] border-slate-200 bg-slate-100 text-slate-700 shadow-none text-xs font-bold uppercase tracking-[0.2em]';
}

function AdminPlanList({
  plans = [],
  difficultyLevels = [],
  loading = false,
  onEdit,
  onBuilder,
  onDelete,
  onStatusChange,
}) {
  const getDifficultyLabel = (plan) => {
    if (plan?.difficulty_level?.name) {
      return plan.difficulty_level.name;
    }

    if (!plan?.difficulty_level_id) {
      return 'Any';
    }

    const matchedLevel = difficultyLevels.find((level) => Number(level.id) === Number(plan.difficulty_level_id));
    return matchedLevel?.name || 'Any';
  };

  const columns = [
    { key: 'plan', label: 'Plan' },
    { key: 'category', label: 'Category' },
    { key: 'days', label: 'Days' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions', className: 'text-right' },
  ];

  const handleStatusChange = (plan, nextStatus) => {
    if (!plan || !onStatusChange) {
      return;
    }

    onStatusChange(plan, nextStatus === 'active');
  };

  return (
    <div className="space-y-4">
      <div className="md:hidden">
        <div className="space-y-3">
          {plans.map((plan) => (
            <article key={plan.id} className="surface-card p-4 shadow-card">
              <div className="flex items-start gap-4">
                <PlanAvatar plan={plan} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-text-primary">{plan.name}</h3>
                      <p className="mt-1 truncate text-sm text-text-secondary">{plan.slug}</p>
                    </div>
                    <Select
                      id={`plan-status-mobile-${plan.id}`}
                      label={null}
                      value={plan.is_active ? 'active' : 'inactive'}
                      onChange={(event) => handleStatusChange(plan, event.target.value)}
                      disabled={loading}
                      className={getStatusSelectClassName(Boolean(plan.is_active))}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Select>
                  </div>

                  <div className="mt-4 grid gap-2 rounded-2xl bg-background px-4 py-4">
                    <MetaLine label="Category" value={plan.category?.name} />
                    <MetaLine label="Days" value={plan.days_per_week} />
                    <MetaLine label="Difficulty" value={plan.difficulty_level?.name} />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <Button variant="secondary" fullWidth onClick={() => onEdit?.(plan)}>
                      Edit
                    </Button>
                    <Button variant="secondary" fullWidth onClick={() => onBuilder?.(plan)}>
                      Builder
                    </Button>
                    <Button variant="danger" fullWidth onClick={() => onDelete?.(plan)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="hidden md:block">
        <AdminTable
          loading={loading}
          columns={columns}
          emptyState={null}
        >
          {plans.map((plan) => (
            <tr key={plan.id} className={classNames('hover:bg-surfaceMuted/50 transition')}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <PlanAvatar plan={plan} />
                  <div className="min-w-0">
                    <p className="font-semibold text-text-primary">{plan.name}</p>
                    <p className="mt-1 text-sm text-text-muted">{plan.slug}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-text-secondary">{plan.category?.name || 'Any'}</td>
              <td className="px-4 py-4 text-sm text-text-secondary">{plan.days_per_week}</td>
              <td className="px-4 py-4 text-sm text-text-secondary">{getDifficultyLabel(plan)}</td>
              <td className="px-4 py-4">
                <Select
                  id={`plan-status-${plan.id}`}
                  label={null}
                  value={plan.is_active ? 'active' : 'inactive'}
                  onChange={(event) => handleStatusChange(plan, event.target.value)}
                  disabled={loading}
                  className={getStatusSelectClassName(Boolean(plan.is_active))}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </td>
              <td className="px-4 py-4 text-right">
                <div className="inline-flex gap-2">
                  <Button variant="secondary" onClick={() => onEdit?.(plan)}>
                    Edit
                  </Button>
                  <Button variant="secondary" onClick={() => onBuilder?.(plan)}>
                    Builder
                  </Button>
                  <Button variant="danger" onClick={() => onDelete?.(plan)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </div>
    </div>
  );
}

export default AdminPlanList;
