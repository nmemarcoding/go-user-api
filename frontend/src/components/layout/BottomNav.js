import { NavLink } from 'react-router-dom';
import GymIcon from './GymIcon';
import { classNames } from '../../utils/classNames';
import useAuthStore from '../../store/authStore';
import { isAdminUser } from '../../utils/admin';

function BottomNav() {
  const user = useAuthStore((state) => state.user);
  const adminVisible = isAdminUser(user);
  const navItems = [
    { to: '/workout', label: 'Workout', icon: 'workout' },
    { to: '/exercises', label: 'Exercises', icon: 'exercises' },
    { to: '/plans', label: 'Library', icon: 'library' },
    { to: '/progress', label: 'Progress', icon: 'progress' },
    { to: adminVisible ? '/admin/profile' : '/profile', label: adminVisible ? 'Admin' : 'Settings', icon: 'settings' },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-[430px] grid-cols-5 gap-1 px-2 pb-4 pt-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={false}
            className={({ isActive }) =>
              classNames(
                'relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400',
                isActive ? 'text-brand-400' : 'text-text-muted hover:text-text-primary'
              )
            }
          >
            {() => (
              <>
                <GymIcon name={item.icon} className="h-7 w-7" />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default BottomNav;
