import { renderHook, act } from '@testing-library/react';
import useAuthStore from './authStore';
import * as tokenStorage from '../services/tokenStorage';

vi.mock('../services/tokenStorage');

describe('authStore', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    tokenStorage.getAccessToken.mockReturnValue(null);
    tokenStorage.getRefreshToken.mockReturnValue(null);
  });

  describe('initial state', () => {
    it('should initialize with auth state properties', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(result.current).toHaveProperty('user');
      expect(result.current).toHaveProperty('isAuthenticated');
      expect(result.current).toHaveProperty('sessionStatus');
      expect(result.current).toHaveProperty('accessToken');
      expect(result.current).toHaveProperty('refreshToken');
    });

    it('should have methods for state management', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(typeof result.current.setSession).toBe('function');
      expect(typeof result.current.clearSession).toBe('function');
      expect(typeof result.current.setTokens).toBe('function');
      expect(typeof result.current.setUser).toBe('function');
    });
  });

  describe('setSession', () => {
    it('should set user and access token', () => {
      const { result } = renderHook(() => useAuthStore());
      const userData = { id: 1, email: 'user@example.com' };

      act(() => {
        result.current.setSession({
          user: userData,
          accessToken: 'access-token',
        });
      });

      expect(result.current.user).toEqual(userData);
      expect(result.current.accessToken).toBe('access-token');
    });

    it('should set refresh token', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({
          refreshToken: 'refresh-token',
        });
      });

      expect(result.current.refreshToken).toBe('refresh-token');
    });

    it('should set authenticated to true', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({ accessToken: 'token' });
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should set session status to authenticated', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({ accessToken: 'token' });
      });

      expect(result.current.sessionStatus).toBe('authenticated');
    });

    it('should store tokens in storage', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        });
      });

      expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('access-token');
      expect(tokenStorage.setRefreshToken).toHaveBeenCalledWith('refresh-token');
    });

    it('should preserve existing token when setting user only', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setTokens({ accessToken: 'existing-token' });
      });

      act(() => {
        result.current.setSession({ user: { id: 1 } });
      });

      expect(result.current.accessToken).toBe('existing-token');
      expect(result.current.user).toEqual({ id: 1 });
    });
  });

  describe('setUser', () => {
    it('should set user data', () => {
      const { result } = renderHook(() => useAuthStore());
      const userData = { id: 1, email: 'user@example.com', name: 'John' };

      act(() => {
        result.current.setUser(userData);
      });

      expect(result.current.user).toEqual(userData);
    });
  });

  describe('setTokens', () => {
    it('should update access and refresh tokens', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setTokens({
          accessToken: 'new-access',
          refreshToken: 'new-refresh',
        });
      });

      expect(result.current.accessToken).toBe('new-access');
      expect(result.current.refreshToken).toBe('new-refresh');
    });

    it('should update isAuthenticated when access token is set', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setTokens({ accessToken: 'token' });
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should preserve existing tokens when not provided', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setTokens({ accessToken: 'access-token', refreshToken: 'old-refresh' });
      });

      act(() => {
        result.current.setTokens({ refreshToken: 'new-refresh' });
      });

      expect(result.current.accessToken).toBe('access-token');
      expect(result.current.refreshToken).toBe('new-refresh');
    });
  });

  describe('clearSession', () => {
    it('should clear user data', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({ user: { id: 1 } });
      });

      act(() => {
        result.current.clearSession();
      });

      expect(result.current.user).toBeNull();
    });

    it('should clear tokens', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setTokens({
          accessToken: 'token',
          refreshToken: 'refresh',
        });
      });

      act(() => {
        result.current.clearSession();
      });

      expect(result.current.accessToken).toBeNull();
      expect(result.current.refreshToken).toBeNull();
    });

    it('should set authenticated to false', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({ accessToken: 'token' });
      });

      act(() => {
        result.current.clearSession();
      });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should set session status to anonymous', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSession({ accessToken: 'token' });
      });

      act(() => {
        result.current.clearSession();
      });

      expect(result.current.sessionStatus).toBe('anonymous');
    });

    it('should clear auth session in storage', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.clearSession();
      });

      expect(tokenStorage.clearAuthSession).toHaveBeenCalled();
    });
  });

  describe('setSessionStatus', () => {
    it('should update session status', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setSessionStatus('loading');
      });

      expect(result.current.sessionStatus).toBe('loading');
    });
  });

  describe('bootstrapSession', () => {
    it('should handle session bootstrap with auth store', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(typeof result.current.bootstrapSession).toBe('function');
    });
  });
});
