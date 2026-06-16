import { NavLink } from 'react-router-dom';
import Button from '../ui/Button';
import { classNames } from '../../utils/classNames';
import useAuthStore from '../../store/authStore';
import { isAdminUser } from '../../utils/admin';

function DesktopSidebar({ onLogoutClick }) {
  const user = useAuthStore((state) => state.user);
  const adminVisible = isAdminUser(user);
  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/plans', label: 'Plans' },
    { to: '/exercises', label: 'Exercises' },
    { to: '/workout', label: 'Workout' },
    { to: '/progress', label: 'Progress' },
    { to: adminVisible ? '/admin/profile' : '/profile', label: adminVisible ? 'Admin Profile' : 'Profile' },
  ];

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:gap-4 md:sticky md:top-6 md:self-start">
      <div className="surface-card overflow-hidden">
        <div className="border-b border-border px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">
            Workout App
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text-primary">
            Stay on track
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Quick access to your daily workout tools.
          </p>
        </div>

        <nav className="space-y-2 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                classNames(
                  'flex min-h-11 items-center rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-text-primary hover:bg-surfaceMuted'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          {adminVisible ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                classNames(
                  'mt-3 flex min-h-11 items-center rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-text-primary hover:bg-surfaceMuted'
                )
              }
            >
              Admin dashboard
            </NavLink>
          ) : null}
        </nav>
      </div>

      <div className="surface-card px-4 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">
          Quick actions
        </p>
        <Button variant="ghost" fullWidth className="mt-3 justify-start px-4" onClick={onLogoutClick}>
          Logout
        </Button>
      </div>
    </aside>
  );
}

export default DesktopSidebar;
