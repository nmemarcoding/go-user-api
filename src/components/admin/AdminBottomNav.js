import { NavLink } from 'react-router-dom';
import GymIcon from '../layout/GymIcon';
import { classNames } from '../../utils/classNames';

const primaryItems = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/users', label: 'Users', icon: 'users' },
  { to: '/admin/exercises', label: 'Exercises', icon: 'exercises' },
  { to: '/admin/plans', label: 'Plans', icon: 'plans' },
];

function AdminBottomNav({ onMoreClick }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-[430px] grid-cols-5 gap-1 px-2 pb-4 pt-3">
        {primaryItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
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

        <button
          type="button"
          onClick={onMoreClick}
          aria-label="More admin options"
          className="relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[11px] font-bold text-text-muted transition hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <GymIcon name="more" className="h-7 w-7" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}

export default AdminBottomNav;
