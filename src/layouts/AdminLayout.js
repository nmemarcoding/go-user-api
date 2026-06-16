import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminBottomNav from '../components/admin/AdminBottomNav';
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

        <div className="min-w-0 flex-1 px-4 py-4 pb-28 sm:px-5 lg:px-0 lg:py-0 lg:pb-0">
          <AdminBreadcrumbs />
          <Outlet />
        </div>
      </div>

      <AdminBottomNav onMoreClick={() => setIsMobileOpen(true)} />
    </main>
  );
}

export default AdminLayout;
