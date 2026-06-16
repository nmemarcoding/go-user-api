import { classNames } from '../../utils/classNames';

const statusStyles = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-slate-100 text-slate-700 ring-slate-200',
  suspended: 'bg-amber-50 text-amber-800 ring-amber-200',
  healthy: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  connected: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  degraded: 'bg-amber-50 text-amber-800 ring-amber-200',
  checking: 'bg-slate-100 text-slate-700 ring-slate-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  error: 'bg-red-50 text-red-700 ring-red-200',
  info: 'bg-brand-50 text-brand-700 ring-brand-200',
  low: 'bg-slate-100 text-slate-700 ring-slate-200',
  medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  high: 'bg-red-50 text-red-700 ring-red-200',
};

function AdminStatusBadge({ status = 'inactive', children }) {
  const tone = String(status || 'inactive').toLowerCase();

  return (
    <span
      className={classNames(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ring-1 ring-inset',
        statusStyles[tone] || statusStyles.inactive
      )}
    >
      {children || tone}
    </span>
  );
}

export default AdminStatusBadge;
