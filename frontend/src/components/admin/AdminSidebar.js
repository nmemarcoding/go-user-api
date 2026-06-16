import { NavLink } from 'react-router-dom';
import Button from '../ui/Button';
import Modal from '../modal/Modal';
import { classNames } from '../../utils/classNames';
import { isAdminUser } from '../../utils/admin';
import useAuthStore from '../../store/authStore';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '▣' },
  { to: '/admin/users', label: 'Users', icon: '◫' },
  { to: '/admin/exercises', label: 'Exercises', icon: '⌁' },
  { to: '/admin/plans', label: 'Plans', icon: '📋' },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: '▤' },
  { to: '/admin/settings', label: 'Settings', icon: '⚙' },
  { to: '/admin/broadcast', label: 'Broadcast', icon: '✦' },
  { to: '/admin/profile', label: 'Profile', icon: '●' },
];

function AdminNavLinks({ onNavigate }) {
  return (
    <nav className="grid gap-2" aria-label="Admin navigation">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/admin'}
          onClick={onNavigate}
          className={({ isActive }) =>
            classNames(
              'flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400',
              isActive ? 'bg-brand-50 text-brand-700' : 'text-text-primary hover:bg-surfaceMuted'
            )
          }
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-background text-brand-500">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function AdminSidebar({ isMobileOpen = false, onClose, onLogoutClick }) {
  const user = useAuthStore((state) => state.user);
  const adminVisible = isAdminUser(user);

  const sidebarContent = (
    <div className="flex h-full flex-col gap-4">
      <div className="border-b border-border px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Admin</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
          Dashboard tools
        </h2>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          Manage users, settings, audit logs, and broadcasts from one place.
        </p>
      </div>

      <div className="px-3">
        <AdminNavLinks onNavigate={onClose} />
      </div>

      <div className="mt-auto space-y-3 border-t border-border px-5 py-5">
        <Button variant="danger" fullWidth onClick={onLogoutClick}>
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-80 lg:shrink-0 lg:self-start">
        <div className="surface-card sticky top-6 h-[calc(100vh-3rem)] overflow-hidden">
          {sidebarContent}
        </div>
      </aside>

      <Modal
        isOpen={isMobileOpen}
        onClose={onClose}
        title="Admin menu"
        description={adminVisible ? 'Quick navigation for admin tools.' : 'Navigation for admin tools.'}
        maxWidth="max-w-sm"
        footer={
          <div className="grid gap-3">
            <Button variant="danger" fullWidth onClick={onLogoutClick}>
              Logout
            </Button>
            <Button variant="secondary" fullWidth onClick={onClose}>
              Close
            </Button>
          </div>
        }
      >
        <AdminNavLinks onNavigate={onClose} />
      </Modal>
    </>
  );
}

export default AdminSidebar;
