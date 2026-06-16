import { login, register, logout, refreshSession, forgotPassword, resetPassword, getCurrentUser } from './auth';
import * as tokenStorage from './tokenStorage';
import api from './api';

vi.mock('./api');
vi.mock('./tokenStorage');

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should call login endpoint with credentials', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { token: 'access-token', user: { id: 1 } } } });

      await login({ email: 'user@example.com', password: 'password' });

      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'user@example.com',
        password: 'password',
      });
    });

    it('should set access token on successful login', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { token: 'access-token' } } });

      await login({ email: 'user@example.com', password: 'password' });

      expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('access-token');
    });

    it('should set refresh token if returned', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { token: 'access-token', refresh_token: 'refresh-token' } } });

      await login({ email: 'user@example.com', password: 'password' });

      expect(tokenStorage.setRefreshToken).toHaveBeenCalledWith('refresh-token');
    });

    it('should return user data', async () => {
      const userData = { id: 1, email: 'user@example.com', name: 'John' };
      api.post.mockResolvedValueOnce({ data: { data: { token: 'access-token', user: userData } } });

      const result = await login({ email: 'user@example.com', password: 'password' });

      expect(result.user).toEqual(userData);
    });

    it('should handle login error', async () => {
      const error = new Error('Invalid credentials');
      api.post.mockRejectedValueOnce(error);

      await expect(login({ email: 'user@example.com', password: 'wrong' })).rejects.toThrow();
    });
  });

  describe('logout', () => {
    it('should call logout endpoint with refresh token', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { message: 'Logged out' } } });

      await logout('refresh-token');

      expect(api.post).toHaveBeenCalledWith('/auth/logout', {
        refresh_token: 'refresh-token',
      });
    });

    it('should clear auth session after logout', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { message: 'Logged out' } } });

      await logout('refresh-token');

      expect(tokenStorage.clearAuthSession).toHaveBeenCalled();
    });

    it('should clear session even on logout error', async () => {
      api.post.mockRejectedValueOnce(new Error('Network error'));

      try {
        await logout('refresh-token');
      } catch (e) {
        // Expected
      }

      expect(tokenStorage.clearAuthSession).toHaveBeenCalled();
    });
  });

  describe('refreshSession', () => {
    it('should call refresh endpoint with refresh token', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { access_token: 'new-token' } } });

      await refreshSession('refresh-token');

      expect(api.post).toHaveBeenCalledWith('/auth/refresh', {
        refresh_token: 'refresh-token',
      });
    });

    it('should update access token on successful refresh', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { access_token: 'new-token' } } });

      await refreshSession('refresh-token');

      expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('new-token');
    });

    it('should update refresh token if returned', async () => {
      api.post.mockResolvedValueOnce({
        data: { data: { access_token: 'new-token', refresh_token: 'new-refresh-token' } },
      });

      await refreshSession('refresh-token');

      expect(tokenStorage.setRefreshToken).toHaveBeenCalledWith('new-refresh-token');
    });

    it('should return updated tokens', async () => {
      api.post.mockResolvedValueOnce({
        data: { data: { access_token: 'new-token', refresh_token: 'new-refresh' } },
      });

      const result = await refreshSession('refresh-token');

      expect(result.access_token).toBe('new-token');
      expect(result.refresh_token).toBe('new-refresh');
    });
  });

  describe('register', () => {
    it('should call register endpoint', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { id: 1, email: 'newuser@example.com' } } });

      await register({ email: 'newuser@example.com', password: 'password' });

      expect(api.post).toHaveBeenCalledWith('/auth/register', {
        email: 'newuser@example.com',
        password: 'password',
      });
    });

    it('should return created user data', async () => {
      const userData = { id: 1, email: 'newuser@example.com' };
      api.post.mockResolvedValueOnce({ data: { data: userData } });

      const result = await register({ email: 'newuser@example.com', password: 'password' });

      expect(result).toEqual(userData);
    });

    it('should handle registration error', async () => {
      api.post.mockRejectedValueOnce(new Error('Email already exists'));

      await expect(register({ email: 'existing@example.com', password: 'password' })).rejects.toThrow();
    });
  });

  describe('forgotPassword', () => {
    it('should call forgot password endpoint', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { message: 'Email sent' } } });

      await forgotPassword({ email: 'user@example.com' });

      expect(api.post).toHaveBeenCalledWith('/auth/forgot-password', {
        email: 'user@example.com',
      });
    });
  });

  describe('resetPassword', () => {
    it('should call reset password endpoint', async () => {
      api.post.mockResolvedValueOnce({ data: { data: { message: 'Password reset' } } });

      await resetPassword({ token: 'reset-token', password: 'newpassword' });

      expect(api.post).toHaveBeenCalledWith('/auth/reset-password', {
        token: 'reset-token',
        password: 'newpassword',
      });
    });
  });

  describe('getCurrentUser', () => {
    it('should call me endpoint', async () => {
      api.get.mockResolvedValueOnce({ data: { data: { id: 1, email: 'user@example.com' } } });

      await getCurrentUser();

      expect(api.get).toHaveBeenCalledWith('/auth/me');
    });

    it('should return current user data', async () => {
      const userData = { id: 1, email: 'user@example.com', name: 'John' };
      api.get.mockResolvedValueOnce({ data: { data: userData } });

      const result = await getCurrentUser();

      expect(result).toEqual(userData);
    });

    it('should handle unauthorized error', async () => {
      api.get.mockRejectedValueOnce({ response: { status: 401 } });

      await expect(getCurrentUser()).rejects.toEqual({ response: { status: 401 } });
    });
  });
});
