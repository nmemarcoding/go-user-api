import { useNavigate, Outlet } from 'react-router-dom';
import AppHeader from '../components/layout/AppHeader';
import BottomNav from '../components/layout/BottomNav';
import DesktopSidebar from '../components/layout/DesktopSidebar';
import useAuthStore from '../store/authStore';

function AppLayout() {
  const navigate = useNavigate();
  const clearSession = useAuthStore((state) => state.clearSession);

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <div className="app-shell">
        <DesktopSidebar onLogoutClick={handleLogout} />
        <div className="min-w-0 flex-1 pb-28 md:pb-10">
          <AppHeader />
          <Outlet />
        </div>
      </div>
      <BottomNav />
    </main>
  );
}

export default AppLayout;
