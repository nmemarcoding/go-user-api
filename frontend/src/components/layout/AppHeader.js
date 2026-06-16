import NotificationBell from './NotificationBell';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import useAuthStore from '../../store/authStore';
import { isAdminUser } from '../../utils/admin';

const routeTitles = [
  { match: '/', title: 'Dashboard' },
  { match: '/workout', title: '' },
  { match: '/exercises', title: 'Library' },
  { match: '/plans', title: 'Library' },
  { match: '/progress', title: 'Progress' },
  { match: '/notifications', title: 'Notifications' },
  { match: '/profile', title: 'Settings' },
];

function getTitle(pathname) {
  return (
    routeTitles.find((item) => (item.match === '/' ? pathname === '/' : pathname.startsWith(item.match)))?.title ||
    'Workout'
  );
}

function AppHeader() {
  const { pathname, search } = useLocation();
  const user = useAuthStore((state) => state.user);
  const title = getTitle(pathname);
  const adminVisible = isAdminUser(user);
  const compactHeader =
    pathname.startsWith('/exercises') ||
    pathname.startsWith('/plans/') ||
    (pathname.startsWith('/workout') && search.includes('active=1'));

  if (compactHeader) {
      return (
        <header className="-mx-4 px-4 pb-5 pt-4 sm:-mx-5 sm:px-5 md:mx-0 md:px-0">
        <div className="flex items-center justify-end gap-3">
          {adminVisible ? (
            <Button as={Link} to="/admin" variant="secondary">
              Admin
            </Button>
          ) : null}
          <NotificationBell />
        </div>
      </header>
    );
  }

  return (
    <header className="-mx-4 mb-5 border-b border-border px-4 pb-5 pt-2 sm:-mx-5 sm:px-5 md:mx-0 md:px-0">
      <div className="flex items-start justify-between gap-4">
        {title ? (
          <h1 className="font-display text-[2.75rem] font-black leading-none text-text-primary">
            {title}
          </h1>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-3">
          {adminVisible ? (
            <Button as={Link} to="/admin" variant="secondary">
              Admin
            </Button>
          ) : null}
          <NotificationBell />
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
