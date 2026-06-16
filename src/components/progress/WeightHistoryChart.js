import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatWeight } from '../../utils/formatters';
import EmptyState from '../feedback/EmptyState';

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const value = payload[0]?.value;

  return (
    <div className="rounded-2xl border border-border bg-surface px-4 py-3 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-text-primary">
        {formatWeight(value, unit)}
      </p>
    </div>
  );
}

function WeightHistoryChart({ data = [], unit = 'kg' }) {
  if (!data || data.length < 2) {
    return (
      <EmptyState
        title="Not enough weight history yet"
        message="Add a few weight logs and the chart will start showing your trend."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id="weightTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#009CA6" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#009CA6" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            interval="preserveStartEnd"
            minTickGap={18}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            width={40}
            domain={['dataMin - 1', 'dataMax + 1']}
          />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Area
            type="monotone"
            dataKey="weight"
            stroke="#009CA6"
            strokeWidth={2.5}
            fill="url(#weightTrendFill)"
            dot={{ r: 3, fill: '#009CA6', strokeWidth: 2, stroke: '#ffffff' }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeightHistoryChart;
