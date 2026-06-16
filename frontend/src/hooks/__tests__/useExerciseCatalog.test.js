import { renderHook, waitFor } from '@testing-library/react';
import { getExercises } from '../../services/exercises';
import { useExerciseCatalog } from '../useExerciseCatalog';

vi.mock('../../services/exercises', () => ({ getExercises: vi.fn() }));

describe('useExerciseCatalog', () => {
  beforeEach(() => vi.clearAllMocks());

  it('accumulates all pages of the exercise catalog', async () => {
    getExercises
      .mockResolvedValueOnce({ items: Array.from({ length: 100 }, (_, i) => ({ id: i })), pagination: { totalPages: 2 } })
      .mockResolvedValueOnce({ items: [{ id: 100 }, { id: 101 }], pagination: { totalPages: 2 } });

    const { result } = renderHook(() => useExerciseCatalog());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.items).toHaveLength(102);
    expect(getExercises).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
  });

  it('captures an error message when loading fails', async () => {
    getExercises.mockRejectedValue(new Error('catalog down'));

    const { result } = renderHook(() => useExerciseCatalog());

    await waitFor(() => expect(result.current.error).toBe('catalog down'));
    expect(result.current.items).toEqual([]);
  });

  it('does nothing when disabled', () => {
    renderHook(() => useExerciseCatalog({ enabled: false }));
    expect(getExercises).not.toHaveBeenCalled();
  });
});
