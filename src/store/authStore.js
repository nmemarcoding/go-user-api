import { create } from 'zustand';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '../services/tokenStorage';

const initialToken = getAccessToken();
const initialRefreshToken = getRefreshToken();

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: initialToken,
  refreshToken: initialRefreshToken,
  isAuthenticated: Boolean(initialToken),
  sessionStatus: 'idle',

  setSessionStatus: (sessionStatus) => set({ sessionStatus }),

  setSession: ({ user = null, accessToken, refreshToken } = {}) => {
    if (accessToken) {
      setAccessToken(accessToken);
    }

    if (refreshToken) {
      setRefreshToken(refreshToken);
    }

    set({
      user,
      accessToken: accessToken ?? get().accessToken,
      refreshToken: refreshToken ?? get().refreshToken,
      isAuthenticated: Boolean(accessToken ?? get().accessToken),
      sessionStatus: 'authenticated',
    });
  },

  setUser: (user) => set({ user }),

  setTokens: ({ accessToken, refreshToken } = {}) => {
    if (accessToken) {
      setAccessToken(accessToken);
    }

    if (refreshToken) {
      setRefreshToken(refreshToken);
    }

    set((state) => ({
      accessToken: accessToken ?? state.accessToken,
      refreshToken: refreshToken ?? state.refreshToken,
      isAuthenticated: Boolean(accessToken ?? state.accessToken),
    }));
  },

  clearSession: () => {
    clearAuthSession();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      sessionStatus: 'anonymous',
    });
  },

  bootstrapSession: async (fetchCurrentUser) => {
    const { accessToken } = get();

    if (!accessToken) {
      set({ user: null, isAuthenticated: false, sessionStatus: 'anonymous' });
      return null;
    }

    set({ sessionStatus: 'loading' });

    try {
      const user = await fetchCurrentUser();
      set({
        user,
        isAuthenticated: true,
        sessionStatus: 'authenticated',
      });
      return user;
    } catch (error) {
      get().clearSession();
      return null;
    }
  },
}));

export default useAuthStore;
