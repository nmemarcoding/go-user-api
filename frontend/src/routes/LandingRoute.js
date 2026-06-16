import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { isAdminUser } from '../utils/admin';
import HomePage from '../pages/HomePage';

function LandingRoute() {
  const user = useAuthStore((state) => state.user);

  if (isAdminUser(user)) {
    return <Navigate to="/admin" replace />;
  }

  return <HomePage />;
}

export default LandingRoute;
