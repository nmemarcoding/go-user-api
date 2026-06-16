import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/feedback/Loader';
import InlineError from '../components/feedback/InlineError';
import EmptyState from '../components/feedback/EmptyState';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import useLogout from '../hooks/useLogout';

const settingsItems = [
  { icon: '▣', label: 'Personal Information', value: 'Name, DOB, sex' },
  { icon: '▭', label: 'Body Measurements', value: 'Height, current, goal' },
  { icon: '◖', label: 'Units of Measurement', value: 'Height + weight units' },
];

function SettingsRow({ icon, label, value, badge = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-surface px-4 py-4 text-left text-text-primary sm:gap-4 sm:px-5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center text-2xl font-black text-brand-400 sm:h-8 sm:w-8">{icon}</span>
      <div className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-text-primary sm:text-sm">{label}</span>
        {value ? <span className="block text-sm text-text-muted sm:text-xs">{value}</span> : null}
      </div>
      {badge ? <span className="h-3 w-3 shrink-0 rounded-full bg-pink-600" /> : null}
      <span className="shrink-0 text-3xl font-black leading-none text-text-muted sm:text-4xl">›</span>
    </button>
  );
}

function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const profile = useProfileStore((state) => state.profile);
  const profileStatus = useProfileStore((state) => state.profileStatus);
  const profileError = useProfileStore((state) => state.profileError);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
  const logoutSession = useLogout();

  useEffect(() => {
    if (profileStatus === 'idle') {
      fetchProfile();
    }
  }, [fetchProfile, profileStatus]);

  const displayName = useMemo(() => {
    const fullName = `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim();
    return fullName || user?.email?.split('@')[0] || 'My Name';
  }, [profile?.first_name, profile?.last_name, user?.email]);

  const handleManage = () => {
    navigate('/profile/edit');
  };

  const handleLogout = async () => {
    await logoutSession();
    navigate('/login', { replace: true });
  };

  if (profileStatus === 'loading' || profileStatus === 'idle') {
    return <Loader label="Loading settings" />;
  }

  if (profileStatus === 'error') {
    return <InlineError message={profileError?.message || 'Failed to load profile'} />;
  }

  if (profileStatus === 'missing' || !profile) {
    return (
      <EmptyState
        title="No profile yet"
        message="Create your profile to unlock settings."
        actionLabel="Create profile"
        onAction={() => navigate('/profile/create')}
      />
    );
  }

  return (
    <div className="space-y-3 pb-6 sm:space-y-4 sm:pb-3">
      <div className="rounded-2xl bg-surface px-4 py-5 sm:rounded-[1.45rem] sm:px-5 sm:py-6">
        <button type="button" onClick={handleManage} className="flex w-full items-center gap-3 text-left sm:gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-background text-5xl text-text-muted sm:h-16 sm:w-16 sm:text-4xl">
            ●
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xl font-black text-text-primary sm:text-2xl">{displayName}</p>
            <p className="text-sm font-semibold text-text-muted sm:text-lg sm:font-bold">Personal Information</p>
          </div>
          <span className="shrink-0 text-3xl font-black sm:text-4xl">›</span>
        </button>

        <div className="my-4 h-px bg-border sm:my-5" />

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-2xl text-brand-400">▣</span>
          <span className="flex-1 text-base font-semibold text-text-primary sm:text-xl">My Account</span>
          <button type="button" onClick={handleManage} className="shrink-0 text-base font-black text-brand-400 sm:text-xl sm:text-text-primary">
            Manage
          </button>
        </div>
      </div>

      {settingsItems.map((item) => (
        <SettingsRow key={item.label} {...item} onClick={handleManage} />
      ))}

      <button
        type="button"
        onClick={() => navigate('/progress')}
        className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-surface px-4 py-4 text-left text-text-primary sm:gap-4 sm:rounded-[1.35rem] sm:px-5 sm:min-h-[4.9rem]"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center text-2xl font-black text-brand-400 sm:h-8 sm:w-8">+</span>
        <span className="min-w-0 flex-1 text-base font-semibold sm:text-[1.35rem] sm:font-medium">Add weight log manually</span>
        <span className="shrink-0 text-3xl font-black leading-none sm:text-4xl">›</span>
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className="flex min-h-16 w-full items-center justify-center rounded-2xl bg-surface px-4 py-4 text-base font-bold text-brand-400 sm:rounded-[1.35rem] sm:px-5 sm:text-[1.35rem] sm:font-black sm:min-h-[4.9rem]"
      >
        Logout
      </button>
    </div>
  );
}

export default ProfilePage;
