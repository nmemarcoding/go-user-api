import Card from '../ui/Card';
import { formatDateWithOffset, formatWeight } from '../../utils/formatters';

function RecentWeightLogsList({ items = [] }) {
  if (!items.length) {
    return (
      <Card title="Recent logs" subtitle="The latest entries you added.">
        <p className="text-sm text-text-secondary">No weight logs yet.</p>
      </Card>
    );
  }

  return (
    <Card title="Recent logs" subtitle="The latest entries you added.">
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-border bg-surface px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-text-primary">{formatWeight(item.weight_value, item.weight_unit)}</p>
                <p className="mt-1 text-sm text-text-secondary">{formatDateWithOffset(item.recorded_on, 1)}</p>
              </div>
              <span className="rounded-full bg-surfaceMuted px-3 py-1 text-xs font-semibold text-text-secondary">
                {item.weight_unit || 'kg'}
              </span>
            </div>
            {item.note ? <p className="mt-3 text-sm leading-6 text-text-secondary">{item.note}</p> : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

export default RecentWeightLogsList;
