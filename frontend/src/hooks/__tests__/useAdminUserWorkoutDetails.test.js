import { act, renderHook, waitFor } from '@testing-library/react';
import { useAdminUserWorkoutDetails } from '../useAdminUserWorkoutDetails';

vi.mock('../../services/api', () => ({
  __esModule: true,
  default: { get: vi.fn() },
}));
vi.mock('../../services/apiHelpers', () => ({
  getResponseData: (response) => response?.data?.data ?? null,
}));

import api from '../../services/api';

describe('useAdminUserWorkoutDetails', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads a workout and its exercises, then opens the modal', async () => {
    api.get
      .mockResolvedValueOnce({ data: { data: { session: { id: 9, name: 'Push' } } } })
      .mockResolvedValueOnce({ data: { data: { items: [{ id: 1 }] } } });

    const { result } = renderHook(() => useAdminUserWorkoutDetails(7));

    await act(async () => {
      await result.current.handleWorkoutClick({ id: 9 });
    });

    await waitFor(() => expect(result.current.workoutDetailsOpen).toBe(true));
    expect(result.current.selectedWorkoutDetails).toMatchObject({ id: 9, name: 'Push', exercises: [{ id: 1 }] });
    expect(result.current.workoutDetailsLoading).toBe(false);
  });

  it('closeWorkoutDetails closes the modal', () => {
    const { result } = renderHook(() => useAdminUserWorkoutDetails(7));
    act(() => result.current.closeWorkoutDetails());
    expect(result.current.workoutDetailsOpen).toBe(false);
  });

  it('handles a failed load with an alert', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValue(new Error('nope'));

    const { result } = renderHook(() => useAdminUserWorkoutDetails(7));
    await act(async () => {
      await result.current.handleWorkoutClick({ id: 9 });
    });

    expect(alertSpy).toHaveBeenCalled();
    expect(result.current.workoutDetailsLoading).toBe(false);
    alertSpy.mockRestore();
    errorSpy.mockRestore();
  });
});
