import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import FullScreenLoader from '../components/FullScreenLoader';
import useProfileStore from '../store/profileStore';

function ProfileGate() {
  const location = useLocation();
  const profile = useProfileStore((state) => state.profile);
  const profileStatus = useProfileStore((state) => state.profileStatus);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);

  useEffect(() => {
    if (profileStatus === 'idle') {
      fetchProfile();
    }
  }, [fetchProfile, profileStatus]);

  if (
    (profileStatus === 'loading' || profileStatus === 'idle') &&
    !profile
  ) {
    return <FullScreenLoader />;
  }

  if (profileStatus === 'missing' && location.pathname !== '/profile/create') {
    return <Navigate to="/profile/create" replace state={{ from: location }} />;
  }

  if (profileStatus === 'loaded' && location.pathname === '/profile/create') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProfileGate;
