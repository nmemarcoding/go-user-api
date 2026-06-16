import { NavLink } from 'react-router-dom';
import Button from '../ui/Button';
import Modal from '../modal/Modal';
import useAuthStore from '../../store/authStore';
import { isAdminUser } from '../../utils/admin';

function MobileMenuDrawer({ isOpen, onClose, onLogoutClick }) {
  const user = useAuthStore((state) => state.user);
  const adminVisible = isAdminUser(user);
  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/plans', label: 'Plans' },
    { to: '/workout', label: 'Workout' },
    { to: '/progress', label: 'Progress' },
    { to: adminVisible ? '/admin/profile' : '/profile', label: adminVisible ? 'Admin Profile' : 'Profile' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Menu"
      description="Quick navigation across the app."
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
      <div className="grid gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-12 items-center rounded-2xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                isActive
                  ? 'border-brand-200 bg-brand-50 text-brand-700'
                  : 'border-border bg-surface text-text-primary hover:bg-surfaceMuted'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </Modal>
  );
}

export default MobileMenuDrawer;
