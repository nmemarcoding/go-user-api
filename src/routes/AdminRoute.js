import { Navigate, Outlet, useLocation } from 'react-router-dom';
import FullScreenLoader from '../components/FullScreenLoader';
import useAuthStore from '../store/authStore';
import { isAdminUser } from '../utils/admin';

function AdminRoute() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (sessionStatus === 'loading' || sessionStatus === 'idle') {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdminUser(user)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;

