import {
  REFRESH_TOKEN_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
  clearAccessToken,
  clearAuthSession,
  clearRefreshToken,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '../tokenStorage';

describe('tokenStorage', () => {
  beforeEach(() => localStorage.clear());

  it('returns null when nothing is stored', () => {
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
  });

  it('persists and reads the access token under the expected key', () => {
    setAccessToken('access-1');
    expect(getAccessToken()).toBe('access-1');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('access-1');
  });

  it('persists and reads the refresh token under the expected key', () => {
    setRefreshToken('refresh-1');
    expect(getRefreshToken()).toBe('refresh-1');
    expect(localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBe('refresh-1');
  });

  it('clearAccessToken removes only the access token', () => {
    setAccessToken('a');
    setRefreshToken('r');
    clearAccessToken();
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBe('r');
  });

  it('clearRefreshToken removes only the refresh token', () => {
    setAccessToken('a');
    setRefreshToken('r');
    clearRefreshToken();
    expect(getRefreshToken()).toBeNull();
    expect(getAccessToken()).toBe('a');
  });

  it('clearAuthSession removes both tokens', () => {
    setAccessToken('a');
    setRefreshToken('r');
    clearAuthSession();
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
  });
});
