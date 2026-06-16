import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import EmptyState from '../components/feedback/EmptyState';
import RemoteImage from '../components/ui/RemoteImage';
import { getExercises } from '../services/exercises';

function ExerciseCard({ exercise }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-surface shadow-card sm:rounded-[1.35rem]">
      <div className="relative h-48 bg-gradient-to-br from-slate-700 to-slate-900 sm:h-52 lg:h-64">
        {exercise.thumbnail?.url ? (
          <RemoteImage src={exercise.thumbnail.url} alt={exercise.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-center text-sm font-black uppercase tracking-[0.24em] text-brand-400 sm:text-sm">
            {exercise.primary_muscle_group?.name || 'Exercise'}
          </div>
        )}
      </div>
      <div className="space-y-2 px-4 py-4 sm:space-y-2 sm:px-4 sm:py-4">
        <p className="text-lg font-semibold leading-tight text-text-primary sm:text-[1.35rem]">{exercise.name}</p>
        <p className="text-sm uppercase tracking-[0.18em] text-text-muted sm:text-sm">
          {exercise.primary_muscle_group?.name || 'Exercise'}
        </p>
      </div>
    </article>
  );
}

function ExercisesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const search = searchParams.get('search') || undefined;
        const perPage = 100;
        let page = 1;
        let totalPages = 1;
        const nextItems = [];

        while (page <= totalPages) {
          const result = await getExercises({
            page,
            per_page: perPage,
            search,
          });

          const pageItems = Array.isArray(result?.items) ? result.items : [];
          nextItems.push(...pageItems);
          totalPages = Number(result?.pagination?.totalPages || 1);
          page += 1;

          if (pageItems.length < perPage && page > totalPages) {
            break;
          }
        }

        if (!isMounted) {
          return;
        }

        setItems(nextItems);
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
  }, [searchParams]);

  const categories = useMemo(() => {
    const cats = new Set(items.map((ex) => ex.primary_muscle_group?.name || 'Other'));
    return Array.from(cats).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!categoryFilter) return items;
    return items.filter((ex) => (ex.primary_muscle_group?.name || 'Other') === categoryFilter);
  }, [items, categoryFilter]);

  const groupedExercises = useMemo(() => {
    const groups = {};
    filteredItems.forEach((exercise) => {
      const groupName = exercise.primary_muscle_group?.name || 'Other';
      if (!groups[groupName]) {
        groups[groupName] = [];
      }
      groups[groupName].push(exercise);
    });
    return Object.entries(groups).sort(([nameA], [nameB]) => nameA.localeCompare(nameB));
  }, [filteredItems]);

  const muscleTitle = useMemo(() => {
    return (searchParams.get('search') || 'LIBRARY').toUpperCase();
  }, [searchParams]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (searchValue.trim()) {
      nextParams.set('search', searchValue.trim());
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams);
  };

  if (status === 'loading') {
    return <Loader label="Loading exercises" />;
  }

  if (status === 'error') {
    return <InlineError title="Exercises unavailable" message={error?.message || 'Please try again.'} />;
  }

  return (
    <div className="-mx-4 -mt-5 space-y-6 pb-8 sm:-mx-5 sm:space-y-5 sm:pb-5">
      <div className="border-b border-border px-4 pb-5 pt-5 sm:px-5 sm:pb-4 sm:pt-4">
        <div className="flex items-center justify-between text-text-primary">
          <Link to="/workout" className="text-4xl leading-none sm:text-5xl">‹</Link>
          <span className="w-9" />
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2 sm:gap-4">
          <span className="text-3xl text-text-secondary sm:text-4xl">⌕</span>
          <input
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search exercises"
            className="min-w-0 flex-1 rounded-full bg-surface px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted sm:px-4 sm:py-3 sm:text-base"
          />
        </form>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-center text-lg font-bold text-text-secondary sm:text-[1.9rem] sm:flex-1">{muscleTitle}</p>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-text-primary outline-none sm:rounded-full sm:px-4 sm:py-2 sm:text-base"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="space-y-7 px-4 sm:space-y-6 sm:px-5">
        {items.length ? (
          groupedExercises.map(([groupName, groupItems]) => (
            <div key={groupName}>
              <h2 className="mb-4 text-base font-bold uppercase tracking-widest text-text-secondary sm:mb-4 sm:text-lg">{groupName}</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {groupItems.map((exercise) => (
                  <ExerciseCard key={exercise.id} exercise={exercise} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <EmptyState title="No exercises found" message="Try a different search term." />
        )}
      </section>
    </div>
  );
}

export default ExercisesPage;
