import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import EmptyState from '../components/feedback/EmptyState';
import { getCurrentPlan, getWorkoutPlans } from '../services/plans';

function PlanCard({ plan, isActive }) {
  return (
    <Link
      to={`/plans/${plan.id}`}
      className="block overflow-hidden rounded-[1.5rem] bg-surface shadow-card transition hover:-translate-y-0.5"
    >
      <div className="bg-gradient-to-r from-brand-400 via-brand-500 to-amber-300 px-4 py-4 text-white sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em]">
              {plan.category?.name || 'Workout plan'}
            </p>
            <h3 className="mt-2 text-xl font-black leading-tight sm:text-2xl">{plan.name}</h3>
          </div>
          <span className="w-fit rounded-full bg-text-primary/10 px-3 py-1 text-sm font-black">
            {plan.days_per_week} days
          </span>
        </div>
      </div>
      <div className="space-y-4 px-4 py-4 sm:px-5 sm:py-5">
        <p className="text-sm leading-6 text-text-secondary">
          {plan.description || 'A guided routine you can activate and schedule around your week.'}
        </p>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-text-muted">
            {isActive ? (
              <>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                Active now
              </>
            ) : (
              <>
                <span className="h-2.5 w-2.5 rounded-full bg-brand-400" />
                Preview
              </>
            )}
          </div>
          <span className="text-2xl font-black text-text-primary sm:text-3xl">›</span>
        </div>
      </div>
    </Link>
  );
}

function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const [plansResult, currentPlanResult] = await Promise.all([
          getWorkoutPlans(),
          getCurrentPlan().catch((currentPlanError) => {
            if (currentPlanError?.response?.status === 404) {
              return null;
            }
            throw currentPlanError;
          }),
        ]);

        if (!isMounted) {
          return;
        }

        setPlans(plansResult?.items || []);
        setCurrentPlan(currentPlanResult);
        setStatus('loaded');
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setError(loadError);
        setStatus('error');
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  const groupedPlans = useMemo(() => {
    const activePlans = plans.filter((plan) => plan.is_active);
    return activePlans.reduce((groups, plan) => {
      const key = plan.category?.name || 'Plans';
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(plan);
      return groups;
    }, {});
  }, [plans]);

  if (status === 'loading') {
    return <Loader label="Loading plans" />;
  }

  if (status === 'error') {
    return <InlineError title="Plans unavailable" message={error?.message || 'Please try again.'} />;
  }

  const groupEntries = Object.entries(groupedPlans);

  return (
    <div className="space-y-5 pb-4 sm:space-y-6">
      <section className="rounded-[1.6rem] bg-surface px-4 py-4 shadow-card sm:px-5 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-brand-400">Library</p>
            <h2 className="mt-2 text-2xl font-black leading-tight text-text-primary sm:text-3xl">
              {currentPlan?.enrollment?.plan?.name || 'Choose your next plan'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              {currentPlan?.enrollment?.plan
                ? 'You already have a live plan. Opening another one lets you replace it with a new schedule.'
                : 'Browse backend-powered plans, preview the training days, then activate the one you want.'}
            </p>
          </div>
          <span className="w-fit rounded-full bg-background px-3 py-1 text-sm font-black text-brand-400">
            {currentPlan?.enrollment?.plan ? 'Active' : 'Open'}
          </span>
        </div>
      </section>

      {groupEntries.length === 0 ? (
        <EmptyState title="No plans available" message="No active workout plans were returned by the backend." />
      ) : null}

      {groupEntries.map(([categoryName, categoryPlans]) => (
        <section key={categoryName} className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h3 className="text-[1.45rem] font-black leading-none text-text-primary sm:text-[1.9rem]">{categoryName}</h3>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-text-muted">
              {categoryPlans.length} plan{categoryPlans.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="space-y-4">
            {categoryPlans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isActive={currentPlan?.enrollment?.plan?.id === plan.id}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default PlansPage;
