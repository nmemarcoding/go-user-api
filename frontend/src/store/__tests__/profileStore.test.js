import { getProfile } from '../../services/profile';
import useProfileStore from '../profileStore';

vi.mock('../../services/profile', () => ({ getProfile: vi.fn() }));

const reset = () =>
  useProfileStore.setState({ profile: null, profileStatus: 'idle', profileError: null });

describe('profileStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    reset();
  });

  it('setProfile stores a profile and marks it loaded', () => {
    useProfileStore.getState().setProfile({ id: 1 });
    expect(useProfileStore.getState()).toMatchObject({ profile: { id: 1 }, profileStatus: 'loaded', profileError: null });
  });

  it('setProfile with null marks the profile missing', () => {
    useProfileStore.getState().setProfile(null);
    expect(useProfileStore.getState().profileStatus).toBe('missing');
  });

  it('clearProfile resets to idle', () => {
    useProfileStore.getState().setProfile({ id: 1 });
    useProfileStore.getState().clearProfile();
    expect(useProfileStore.getState()).toMatchObject({ profile: null, profileStatus: 'idle', profileError: null });
  });

  it('fetchProfile loads the profile from the service', async () => {
    getProfile.mockResolvedValueOnce({ profile: { id: 7 } });
    const result = await useProfileStore.getState().fetchProfile();
    expect(result).toEqual({ id: 7 });
    expect(useProfileStore.getState()).toMatchObject({ profile: { id: 7 }, profileStatus: 'loaded' });
  });

  it('fetchProfile marks missing when the service returns no profile', async () => {
    getProfile.mockResolvedValueOnce({ profile: null });
    const result = await useProfileStore.getState().fetchProfile();
    expect(result).toBeNull();
    expect(useProfileStore.getState().profileStatus).toBe('missing');
  });

  it('fetchProfile treats a 404 as "missing" without throwing', async () => {
    getProfile.mockRejectedValueOnce({ response: { status: 404 } });
    const result = await useProfileStore.getState().fetchProfile();
    expect(result).toBeNull();
    expect(useProfileStore.getState()).toMatchObject({ profile: null, profileStatus: 'missing', profileError: null });
  });

  it('fetchProfile sets error state and rethrows on non-404 failures', async () => {
    const error = { response: { status: 500 } };
    getProfile.mockRejectedValueOnce(error);
    await expect(useProfileStore.getState().fetchProfile()).rejects.toBe(error);
    expect(useProfileStore.getState()).toMatchObject({ profileStatus: 'error', profileError: error });
  });

  it('fetchProfile short-circuits while already loading', async () => {
    useProfileStore.setState({ profileStatus: 'loading', profile: { id: 'cached' } });
    const result = await useProfileStore.getState().fetchProfile();
    expect(result).toEqual({ id: 'cached' });
    expect(getProfile).not.toHaveBeenCalled();
  });
});
