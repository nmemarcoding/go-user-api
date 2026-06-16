import useAuthStore from '../authStore';

// Focused coverage for bootstrapSession (the existing authStore.test.js covers
// the synchronous setters).
describe('authStore.bootstrapSession', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, sessionStatus: 'idle' });
  });

  it('marks the session anonymous and skips the fetch when there is no token', async () => {
    const fetchUser = vi.fn();
    const result = await useAuthStore.getState().bootstrapSession(fetchUser);

    expect(result).toBeNull();
    expect(fetchUser).not.toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({ user: null, isAuthenticated: false, sessionStatus: 'anonymous' });
  });

  it('loads the current user when a token is present', async () => {
    useAuthStore.setState({ accessToken: 'tok' });
    const user = { id: 1, email: 'a@b.com' };

    const result = await useAuthStore.getState().bootstrapSession(vi.fn().mockResolvedValue(user));

    expect(result).toEqual(user);
    expect(useAuthStore.getState()).toMatchObject({ user, isAuthenticated: true, sessionStatus: 'authenticated' });
  });

  it('clears the session when fetching the current user fails', async () => {
    useAuthStore.setState({ accessToken: 'tok' });

    const result = await useAuthStore.getState().bootstrapSession(vi.fn().mockRejectedValue(new Error('expired')));

    expect(result).toBeNull();
    expect(useAuthStore.getState()).toMatchObject({ user: null, isAuthenticated: false, sessionStatus: 'anonymous' });
  });
});
