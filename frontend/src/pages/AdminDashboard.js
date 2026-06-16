import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import AdminStatCard from '../components/admin/AdminStatCard';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import AdminTable from '../components/admin/AdminTable';
import useAdminStore from '../store/adminStore';
import api from '../services/api';
import { formatAdminDate, formatAdminDateTime, formatAdminRelativeTime } from '../utils/admin';

function AdminDashboard() {
  const users = useAdminStore((state) => state.users);
  const usersError = useAdminStore((state) => state.usersError);
  const fetchAdminUsers = useAdminStore((state) => state.fetchAdminUsers);
  const fetchAdminSettings = useAdminStore((state) => state.fetchAdminSettings);

  const [health, setHealth] = useState({
    api: 'checking',
    database: 'checking',
    cache: 'unknown',
    lastChecked: null,
  });
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');

      try {
        const [usersResult] = await Promise.all([
          fetchAdminUsers(1, { search: '', status: null }, 10),
          fetchAdminSettings(),
        ]);

        const readyResponse = await api.get('/ready').catch(() => null);
        if (!isMounted) {
          return;
        }

        setHealth({
          api: readyResponse ? 'healthy' : 'degraded',
          database: usersResult ? 'healthy' : 'unknown',
          cache: 'connected',
          lastChecked: new Date().toISOString(),
        });
        setStatus('loaded');
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        void loadError;
        setStatus('error');
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [fetchAdminSettings, fetchAdminUsers]);

  const metrics = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((user) => user.is_active).length;
    const newUsersToday = users.filter((user) => {
      if (!user?.created_at) {
        return false;
      }
      return new Date(user.created_at).toDateString() === new Date().toDateString();
    }).length;

    const activePercent = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;
    const inactiveUsers = totalUsers - activeUsers;

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      activePercent,
      newUsersToday,
    };
  }, [users]);

  const signupTrend = useMemo(() => {
    const byDate = new Map();

    users.forEach((user) => {
      const key = user.created_at ? formatAdminDate(user.created_at) : 'Unknown';
      byDate.set(key, (byDate.get(key) || 0) + 1);
    });

    return Array.from(byDate.entries())
      .slice(-7)
      .map(([date, count]) => ({ date, count }));
  }, [users]);

  const activityTrend = useMemo(() => [
    { label: 'Active', value: metrics.activeUsers },
    { label: 'Inactive', value: metrics.inactiveUsers },
  ], [metrics.activeUsers, metrics.inactiveUsers]);

  const recentUsers = useMemo(() => users.slice(0, 5), [users]);

  if (status === 'loading' && users.length === 0) {
    return <Loader label="Loading admin dashboard" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Admin Dashboard"
        description="A quick overview of users, settings, activity, and system health."
        action={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Refresh
          </Button>
        }
      />

      {usersError ? (
        <ErrorAlert
          title="Dashboard unavailable"
          description={usersError}
          onRetry={() => fetchAdminUsers(1, { search: '', status: null }, 10)}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard label="Total users" value={metrics.totalUsers} subtitle="All registered accounts" />
        <AdminStatCard
          label="Active users"
          value={metrics.activeUsers}
          subtitle={`${metrics.activePercent}% of total`}
          tone="emerald"
        />
        <AdminStatCard label="Inactive users" value={metrics.inactiveUsers} subtitle="Accounts currently disabled" tone="amber" />
        <AdminStatCard label="New today" value={metrics.newUsersToday} subtitle="Created in the last 24 hours" tone="slate" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card title="System health" subtitle="Lightweight health signals from the live API.">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="flex h-full min-w-0 flex-col items-center gap-3 rounded-2xl bg-background px-4 py-4 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">API</p>
              <div className="flex min-w-0 flex-col items-center gap-2">
                <AdminStatusBadge status={health.api}>{health.api}</AdminStatusBadge>
                <span className="text-sm text-text-secondary">/ready</span>
              </div>
            </div>
            <div className="flex h-full min-w-0 flex-col items-center gap-3 rounded-2xl bg-background px-4 py-4 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Database</p>
              <div className="flex min-w-0 flex-col items-center gap-2">
                <AdminStatusBadge status={health.database}>{health.database}</AdminStatusBadge>
                <span className="text-sm text-text-secondary">Live data</span>
              </div>
            </div>
            <div className="flex h-full min-w-0 flex-col items-center gap-3 rounded-2xl bg-background px-4 py-4 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Cache</p>
              <div className="flex min-w-0 flex-col items-center gap-2">
                <AdminStatusBadge status={health.cache}>{health.cache}</AdminStatusBadge>
                <span className="text-sm text-text-secondary">Front-end only</span>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-text-secondary">
            Last checked: {formatAdminDateTime(health.lastChecked)}
          </p>
        </Card>

        <Card title="Quick actions" subtitle="Jump straight to the admin tools.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button as={Link} to="/admin/users" fullWidth>
              Manage users
            </Button>
            <Button as={Link} to="/admin/exercises" variant="secondary" fullWidth>
              Manage exercises
            </Button>
            <Button as={Link} to="/admin/plans" variant="secondary" fullWidth>
              Manage plans
            </Button>
            <Button as={Link} to="/admin/audit-logs" variant="secondary" fullWidth>
              View logs
            </Button>
            <Button as={Link} to="/admin/settings" variant="secondary" fullWidth>
              Settings
            </Button>
            <Button as={Link} to="/admin/broadcast" fullWidth>
              Broadcast
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Signup trend" subtitle="Recent user signups grouped by day.">
          {signupTrend.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={signupTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d8dbe2" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#f5c400" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No user data" message="Create a few users to see the signup trend here." />
          )}
        </Card>

        <Card title="Activity mix" subtitle="Active versus inactive users on the current dataset.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d8dbe2" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {activityTrend.map((entry) => (
                    <Cell key={entry.label} fill={entry.label === 'Active' ? '#5ac8a0' : '#b7becb'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Recent users" subtitle="The latest accounts returned by the backend.">
        {recentUsers.length > 0 ? (
          <>
            {/* Desktop table view */}
            <div className="hidden md:block">
              <AdminTable
                loading={false}
                columns={[
                  { key: 'name', label: 'Name' },
                  { key: 'email', label: 'Email' },
                  { key: 'status', label: 'Status' },
                  { key: 'created', label: 'Joined' },
                ]}
              >
                {recentUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-surfaceMuted/50">
                    <td className="px-4 py-4 text-sm font-semibold text-text-primary">{user.name}</td>
                    <td className="px-4 py-4 text-sm text-text-secondary">{user.email}</td>
                    <td className="px-4 py-4 text-sm">
                      <AdminStatusBadge status={user.status}>{user.status}</AdminStatusBadge>
                    </td>
                    <td className="px-4 py-4 text-sm text-text-secondary">{formatAdminRelativeTime(user.created_at)}</td>
                  </tr>
                ))}
              </AdminTable>
            </div>

            {/* Mobile card view */}
            <div className="md:hidden space-y-3">
              {recentUsers.map((user) => (
                <div key={user.id} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <p className="font-bold text-text-primary">{user.name}</p>
                      <p className="text-xs text-text-secondary mt-1">{user.email}</p>
                    </div>
                    <AdminStatusBadge status={user.status}>{user.status}</AdminStatusBadge>
                  </div>
                  <p className="text-xs text-text-muted">Joined {formatAdminRelativeTime(user.created_at)}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState title="No users yet" message="Once users are available, they will appear here." />
        )}
      </Card>
    </div>
  );
}

export default AdminDashboard;
