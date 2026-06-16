import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import useAuthStore from '../store/authStore';
import useProfileStore from '../store/profileStore';
import useLogout from '../hooks/useLogout';
import {
  formatAdminDateTime,
  formatAdminRelativeTime,
  getDisplayNameFromEmail,
  getEmailFromAccessToken,
  isAdminUser,
} from '../utils/admin';

function AdminProfilePage() {
  const user = useAuthStore((state) => state.user);
  const profile = useProfileStore((state) => state.profile);
  const profileStatus = useProfileStore((state) => state.profileStatus);
  const profileError = useProfileStore((state) => state.profileError);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
  const logout = useLogout();

  useEffect(() => {
    if (profileStatus === 'idle') {
      fetchProfile();
    }
  }, [fetchProfile, profileStatus]);

  if (profileStatus === 'loading' || profileStatus === 'idle') {
    return <Loader label="Loading admin profile" />;
  }

  const fallbackEmail = user?.email || getEmailFromAccessToken();
  const displayName = profile
    ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || getDisplayNameFromEmail(fallbackEmail)
    : getDisplayNameFromEmail(fallbackEmail);
  const accountActive = user?.is_active !== false;

  const adminStats = [
    { label: 'Role', value: isAdminUser(user) ? 'Admin' : 'User' },
    { label: 'Account', value: accountActive ? 'Active' : 'Inactive' },
    { label: 'Email verified', value: user?.email_verified_at ? 'Yes' : 'No' },
    { label: 'Profile', value: profile ? 'Complete' : 'Missing' },
  ];

  if (profileStatus === 'error') {
    return <EmptyState title="Admin profile unavailable" message={profileError?.message || 'Failed to load profile.'} />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Admin Profile"
        description="This account keeps the admin tools and the personal profile in one place."
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title="Account" subtitle="Your admin identity and access level.">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
            <AdminStatusBadge status={accountActive ? 'active' : 'inactive'}>
                {accountActive ? 'Active' : 'Inactive'}
              </AdminStatusBadge>
              <AdminStatusBadge status="info">Admin</AdminStatusBadge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Name</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{displayName}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Email</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{fallbackEmail || '—'}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Joined</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{formatAdminDateTime(profile?.created_at || user?.created_at)}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Last login</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{formatAdminRelativeTime(user?.last_login_at)}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Admin shortcuts" subtitle="Jump to the places you use most.">
          <div className="grid gap-3">
            <Button as={Link} to="/admin" fullWidth>
              Open dashboard
            </Button>
            <Button as={Link} to="/admin/users" variant="secondary" fullWidth>
              Manage users
            </Button>
            <Button as={Link} to="/admin/audit-logs" variant="secondary" fullWidth>
              Audit logs
            </Button>
            <Button as={Link} to="/admin/settings" variant="secondary" fullWidth>
              Settings
            </Button>
            <Button as={Link} to="/admin/broadcast" variant="secondary" fullWidth>
              Broadcast
            </Button>
            <Button variant="danger" fullWidth onClick={logout}>
              Logout
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Personal profile" subtitle="The profile data stored for this account.">
          {profile ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">First name</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{profile.first_name || '—'}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Last name</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{profile.last_name || '—'}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Height</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">
                  {profile.height_value ? `${profile.height_value} ${profile.height_unit || ''}`.trim() : '—'}
                </p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Weight</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">
                  {profile.current_weight_value ? `${profile.current_weight_value} ${profile.current_weight_unit || ''}`.trim() : '—'}
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No personal profile yet"
              message="Create your profile to fill in the personal details shown here."
              actionLabel="Create profile"
              onAction={() => window.location.assign('/profile/create')}
            />
          )}
        </Card>

        <Card title="Admin snapshot" subtitle="A quick summary of this account.">
          <div className="grid gap-4 sm:grid-cols-2">
            {adminStats.map((item) => (
              <div key={item.label} className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">{item.label}</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{item.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminProfilePage;
