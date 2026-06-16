import { create } from 'zustand';
import { getProfile } from '../services/profile';

const useProfileStore = create((set, get) => ({
  profile: null,
  profileStatus: 'idle',
  profileError: null,

  setProfile: (profile) =>
    set({
      profile,
      profileStatus: profile ? 'loaded' : 'missing',
      profileError: null,
    }),

  clearProfile: () =>
    set({
      profile: null,
      profileStatus: 'idle',
      profileError: null,
    }),

  fetchProfile: async () => {
    if (get().profileStatus === 'loading') {
      return get().profile;
    }

    set({ profileStatus: 'loading', profileError: null });

    try {
      const data = await getProfile();
      const profile = data?.profile ?? null;
      set({
        profile,
        profileStatus: profile ? 'loaded' : 'missing',
        profileError: null,
      });
      return profile;
    } catch (error) {
      if (error?.response?.status === 404) {
        set({
          profile: null,
          profileStatus: 'missing',
          profileError: null,
        });
        return null;
      }

      set({
        profile: null,
        profileStatus: 'error',
        profileError: error,
      });
      throw error;
    }
  },
}));

export default useProfileStore;
