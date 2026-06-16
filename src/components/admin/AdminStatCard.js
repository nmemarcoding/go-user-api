import Card from '../ui/Card';

function AdminStatCard({ label, value, subtitle, tone = 'brand' }) {
  const toneStyles = {
    brand: 'from-brand-50 to-white',
    emerald: 'from-emerald-50 to-white',
    amber: 'from-amber-50 to-white',
    slate: 'from-slate-50 to-white',
  };

  return (
    <Card className={`bg-gradient-to-br ${toneStyles[tone] || toneStyles.brand}`}>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-600">{label}</p>
      <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">{value}</p>
      {subtitle ? <p className="mt-1 text-sm text-text-secondary">{subtitle}</p> : null}
    </Card>
  );
}

export default AdminStatCard;

