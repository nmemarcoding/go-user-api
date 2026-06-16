import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { isAdminUser } from '../utils/admin';
import AdminProfilePage from '../pages/AdminProfilePage';
import ProfilePage from '../pages/ProfilePage';

function ProfileRoute() {
  const user = useAuthStore((state) => state.user);

  if (isAdminUser(user)) {
    return <Navigate to="/admin/profile" replace />;
  }

  return <ProfilePage />;
}

export function AdminProfileRoute() {
  return <AdminProfilePage />;
}

export default ProfileRoute;
