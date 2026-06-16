import { useCallback, useEffect, useRef, useState } from 'react';
import { getExercises } from '../services/exercises';

// Loads the full exercise catalog by paging through /exercises (the API caps
// per_page, so we accumulate pages). Used to populate the admin exercise picker.
// Returns { items, loading, error, reload }.
export function useExerciseCatalog({ enabled = true } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const perPage = 100;
      let page = 1;
      let totalPages = 1;
      const nextItems = [];

      while (page <= totalPages) {
        const result = await getExercises({ page, per_page: perPage });
        const pageItems = Array.isArray(result?.items) ? result.items : [];
        nextItems.push(...pageItems);
        totalPages = Number(result?.pagination?.totalPages || 1);
        page += 1;

        if (pageItems.length < perPage && page > totalPages) {
          break;
        }
      }

      if (!mountedRef.current) {
        return;
      }
      setItems(nextItems);
      setLoading(false);
    } catch (err) {
      if (!mountedRef.current) {
        return;
      }
      setLoading(false);
      setError(err?.message || 'Unable to load exercise catalog.');
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    load();
  }, [enabled, load]);

  return { items, loading, error, reload: load };
}
