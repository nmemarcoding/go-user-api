import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Button from '../components/ui/Button';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminBreadcrumbs from '../components/admin/AdminBreadcrumbs';
import useLogout from '../hooks/useLogout';

function AdminLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const logout = useLogout();

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-0 px-0 py-0 lg:gap-6 lg:px-6 lg:py-4">
        <AdminSidebar
          isMobileOpen={isMobileOpen}
          onClose={() => setIsMobileOpen(false)}
          onLogoutClick={logout}
        />

        <div className="min-w-0 flex-1 px-4 py-4 sm:px-5 lg:px-0 lg:py-0">
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <Button variant="secondary" onClick={() => setIsMobileOpen(true)} aria-label="Open admin menu">
              Menu
            </Button>
            <Button variant="ghost" onClick={logout} aria-label="Log out">
              Logout
            </Button>
          </div>

          <AdminBreadcrumbs />
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default AdminLayout;
