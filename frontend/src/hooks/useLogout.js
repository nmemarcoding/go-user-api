import { useCallback } from 'react';
import { logout } from '../services/auth';
import { getRefreshToken } from '../services/tokenStorage';
import useAuthStore from '../store/authStore';
import useToastStore from '../store/toastStore';

function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const addToast = useToastStore((state) => state.addToast);

  return useCallback(async () => {
    const refreshToken = getRefreshToken();

    try {
      if (refreshToken) {
        await logout(refreshToken);
      } else {
        clearSession();
      }
    } catch (error) {
      clearSession();
      const message = error?.response?.data?.message || error?.message || 'Logout failed';
      addToast('error', 'Logout Error', message);
    }
  }, [clearSession, addToast]);
}

export default useLogout;
