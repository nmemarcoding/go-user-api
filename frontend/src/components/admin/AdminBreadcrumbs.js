import { Link, useLocation } from 'react-router-dom';

const crumbs = [
  { path: '/admin', label: 'Dashboard' },
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/users/', label: 'User Detail' },
  { path: '/admin/exercises', label: 'Exercises' },
  { path: '/admin/exercises/create', label: 'Create Exercise' },
  { path: '/admin/plans', label: 'Plans' },
  { path: '/admin/plans/create', label: 'Create Plan' },
  { path: '/admin/audit-logs', label: 'Audit Logs' },
  { path: '/admin/settings', label: 'Settings' },
  { path: '/admin/broadcast', label: 'Broadcast' },
];

function AdminBreadcrumbs() {
  const location = useLocation();
  const matched = [];

  if (location.pathname.startsWith('/admin/users/')) {
    matched.push(crumbs[0], crumbs[1], crumbs[2]);
  } else if (location.pathname === '/admin/users') {
    matched.push(crumbs[0], crumbs[1]);
  } else if (location.pathname === '/admin/exercises/create') {
    matched.push(crumbs[0], crumbs[3], crumbs[4]);
  } else if (location.pathname.startsWith('/admin/exercises/') && location.pathname.endsWith('/edit')) {
    matched.push(crumbs[0], crumbs[3], { path: location.pathname, label: 'Edit Exercise' });
  } else if (location.pathname.startsWith('/admin/exercises')) {
    matched.push(crumbs[0], crumbs[3]);
  } else if (location.pathname === '/admin/plans/create') {
    matched.push(crumbs[0], crumbs[5]);
  } else if (location.pathname.startsWith('/admin/plans/') && location.pathname.endsWith('/edit')) {
    matched.push(crumbs[0], crumbs[5], { path: location.pathname, label: 'Edit Plan' });
  } else if (location.pathname.startsWith('/admin/plans/') && location.pathname.endsWith('/builder')) {
    matched.push(crumbs[0], crumbs[5], { path: location.pathname, label: 'Builder' });
  } else if (location.pathname.startsWith('/admin/plans/') && location.pathname.endsWith('/preview')) {
    matched.push(crumbs[0], crumbs[5], { path: location.pathname, label: 'Preview' });
  } else if (location.pathname === '/admin/plans') {
    matched.push(crumbs[0], crumbs[5]);
  } else {
    if (location.pathname === '/admin') {
      matched.push(crumbs[0]);
    } else {
      const staticMatch = crumbs.filter((item) => location.pathname === item.path && item.path !== '/admin');
      if (staticMatch.length > 0) {
        matched.push(crumbs[0], staticMatch[0]);
      } else {
        matched.push(crumbs[0]);
      }
    }
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-4 hidden text-sm text-text-muted lg:block">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/" className="font-semibold text-text-secondary hover:text-text-primary">
            App
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link to="/admin" className="font-semibold text-text-secondary hover:text-text-primary">
            Admin
          </Link>
        </li>
        {matched.map((crumb) => (
          <li key={crumb.path} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-text-primary">{crumb.label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default AdminBreadcrumbs;
