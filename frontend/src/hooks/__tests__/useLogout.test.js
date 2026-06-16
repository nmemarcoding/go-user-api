import { act, renderHook } from '@testing-library/react';
import { logout } from '../../services/auth';
import { getRefreshToken } from '../../services/tokenStorage';
import useAuthStore from '../../store/authStore';
import useToastStore from '../../store/toastStore';
import useLogout from '../useLogout';

vi.mock('../../services/auth', () => ({ logout: vi.fn() }));
vi.mock('../../services/tokenStorage', () => ({
  getAccessToken: vi.fn(() => null),
  getRefreshToken: vi.fn(),
  setAccessToken: vi.fn(),
  setRefreshToken: vi.fn(),
  clearAccessToken: vi.fn(),
  clearRefreshToken: vi.fn(),
  clearAuthSession: vi.fn(),
}));

describe('useLogout', () => {
  let clearSessionSpy;
  let addToastSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    clearSessionSpy = vi.spyOn(useAuthStore.getState(), 'clearSession').mockImplementation(() => {});
    addToastSpy = vi.spyOn(useToastStore.getState(), 'addToast').mockImplementation(() => {});
  });

  afterEach(() => {
    clearSessionSpy.mockRestore();
    addToastSpy.mockRestore();
  });

  it('calls the logout endpoint when a refresh token exists', async () => {
    getRefreshToken.mockReturnValue('refresh-1');
    logout.mockResolvedValueOnce({});

    const { result } = renderHook(() => useLogout());
    await act(async () => {
      await result.current();
    });

    expect(logout).toHaveBeenCalledWith('refresh-1');
  });

  it('clears the session locally when there is no refresh token', async () => {
    getRefreshToken.mockReturnValue(null);

    const { result } = renderHook(() => useLogout());
    await act(async () => {
      await result.current();
    });

    expect(logout).not.toHaveBeenCalled();
    expect(clearSessionSpy).toHaveBeenCalled();
  });

  it('clears the session and shows a toast when logout fails', async () => {
    getRefreshToken.mockReturnValue('refresh-1');
    logout.mockRejectedValueOnce({ response: { data: { message: 'Server said no' } } });

    const { result } = renderHook(() => useLogout());
    await act(async () => {
      await result.current();
    });

    expect(clearSessionSpy).toHaveBeenCalled();
    expect(addToastSpy).toHaveBeenCalledWith('error', 'Logout Error', 'Server said no');
  });

  it('falls back to the error message when the response has no message', async () => {
    getRefreshToken.mockReturnValue('refresh-1');
    logout.mockRejectedValueOnce(new Error('Network down'));

    const { result } = renderHook(() => useLogout());
    await act(async () => {
      await result.current();
    });

    expect(addToastSpy).toHaveBeenCalledWith('error', 'Logout Error', 'Network down');
  });
});
