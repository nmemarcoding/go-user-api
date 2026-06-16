import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import AdminTable from '../components/admin/AdminTable';
import useAdminStore from '../store/adminStore';
import { formatAdminDate, formatAdminRelativeTime } from '../utils/admin';

const statusOptions = [
  { value: '', label: 'All status' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
];

const sortOptions = [
  { value: 'created_at', label: 'Join date' },
  { value: 'email', label: 'Email' },
  { value: 'name', label: 'Name' },
  { value: 'status', label: 'Status' },
];

function AdminUsersPage() {
  const navigate = useNavigate();
  const {
    users,
    usersLoading,
    usersError,
    usersPagination,
    usersFilters,
    fetchAdminUsers,
    updateUserStatus,
    setUsersFilter,
  } = useAdminStore();

  const [searchTerm, setSearchTerm] = useState(usersFilters.search || '');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [statusDialog, setStatusDialog] = useState(null);
  const [pageSize, setPageSize] = useState(usersPagination.perPage || 20);

  useEffect(() => {
    fetchAdminUsers(1, usersFilters, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchTerm !== usersFilters.search) {
        setUsersFilter('search', searchTerm);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchTerm, setUsersFilter, usersFilters.search]);

  const sortedUsers = useMemo(() => {
    const items = [...users];
    items.sort((left, right) => {
      const leftValue = left[sortBy] ?? '';
      const rightValue = right[sortBy] ?? '';

      let compare = 0;
      if (sortBy === 'created_at') {
        compare = new Date(leftValue) - new Date(rightValue);
      } else {
        compare = String(leftValue).localeCompare(String(rightValue));
      }

      return sortOrder === 'asc' ? compare : -compare;
    });

    return items;
  }, [sortBy, sortOrder, users]);

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((value) => (value === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(key);
    setSortOrder(key === 'created_at' ? 'desc' : 'asc');
  };

  const handlePageChange = (nextPage) => {
    fetchAdminUsers(nextPage, usersFilters, pageSize);
  };

  const handleStatusChange = async (userId, nextStatus) => {
    await updateUserStatus(userId, nextStatus);
    setSelectedUsers([]);
    setStatusDialog(null);
  };

  const handleBatchStatusChange = async (nextStatus) => {
    const targets = selectedUsers.slice();
    for (const userId of targets) {
      // Sequential updates keep the UI stable and easier to recover from errors.
      // eslint-disable-next-line no-await-in-loop
      await updateUserStatus(userId, nextStatus);
    }
    setSelectedUsers([]);
  };

  const toggleSelectedUser = (userId) => {
    setSelectedUsers((current) =>
      current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]
    );
  };

  const isEmpty = sortedUsers.length === 0;

  if (usersLoading && users.length === 0) {
    return <Loader label="Loading users" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="User Management"
        description={`Showing ${users.length} of ${usersPagination.totalRecords} users`}
        action={
          <Button
            variant="secondary"
            onClick={() => fetchAdminUsers(usersPagination.currentPage, usersFilters, pageSize)}
          >
            Refresh
          </Button>
        }
      />

      {usersError ? (
        <ErrorAlert title="Unable to load users" description={usersError} onRetry={() => fetchAdminUsers(1, usersFilters, pageSize)} />
      ) : null}

      <Card>
        <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr_0.8fr_0.7fr_auto]">
          <Input
            id="admin-user-search"
            label="Search"
            placeholder="Search by email"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Select
            id="admin-user-status"
            label="Status"
            value={usersFilters.status || ''}
            onChange={(event) => setUsersFilter('status', event.target.value || null)}
          >
            {statusOptions.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            id="admin-user-sort"
            label="Sort by"
            value={sortBy}
            onChange={(event) => toggleSort(event.target.value)}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            id="admin-user-page-size"
            label="Per page"
            value={String(pageSize)}
            onChange={(event) => {
              const nextSize = Number(event.target.value);
              setPageSize(nextSize);
              fetchAdminUsers(1, usersFilters, nextSize);
            }}
          >
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </Select>
          <div className="flex items-end">
            <Button variant="secondary" fullWidth onClick={() => {
              setSearchTerm('');
              setUsersFilter('status', null);
            }}>
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-4 md:hidden">
        {usersLoading && users.length > 0 ? <Loader label="Loading users" /> : null}

        {!usersLoading && isEmpty ? (
          <EmptyState title="No users found" message="Try a different search or status filter." />
        ) : null}

        {sortedUsers.map((user) => (
          <section key={user.id} className="surface-card overflow-hidden p-4 shadow-card">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selectedUsers.includes(user.id)}
                onChange={() => toggleSelectedUser(user.id)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-border text-brand-500 focus:ring-brand-500"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-text-primary">{user.name}</h3>
                    <p className="mt-1 break-all text-sm text-text-secondary">{user.email}</p>
                  </div>
                  <AdminStatusBadge status={user.status}>{user.status}</AdminStatusBadge>
                </div>

                <div className="mt-4 grid gap-3 rounded-2xl bg-background px-4 py-4 text-sm text-text-secondary">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-text-muted">Joined</span>
                    <span className="font-medium text-text-primary">{formatAdminDate(user.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-text-muted">Last login</span>
                    <span className="font-medium text-text-primary">
                      {formatAdminRelativeTime(user.last_login_at)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2">
                  <Button fullWidth variant="secondary" onClick={() => navigate(`/admin/users/${user.id}`)}>
                    View
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      fullWidth
                      variant="secondary"
                      onClick={() => {
                        setStatusDialog({ user, status: 'active' });
                      }}
                    >
                      Activate
                    </Button>
                    <Button
                      fullWidth
                      variant="danger"
                      onClick={() => {
                        setStatusDialog({ user, status: 'inactive' });
                      }}
                    >
                      Disable
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="hidden md:block">
        <AdminTable
          loading={usersLoading && users.length > 0}
          columns={[
            { key: 'select', label: '' },
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'status', label: 'Status' },
            { key: 'joined', label: 'Joined' },
            { key: 'actions', label: 'Actions' },
          ]}
          emptyState={<EmptyState title="No users found" message="Try a different search or status filter." />}
        >
          {sortedUsers.map((user) => (
            <tr key={user.id} className="hover:bg-surfaceMuted/50">
              <td className="px-4 py-4">
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.id)}
                  onChange={() => toggleSelectedUser(user.id)}
                  className="h-4 w-4 rounded border-border text-brand-500 focus:ring-brand-500"
                />
              </td>
              <td className="px-4 py-4 text-sm font-semibold text-text-primary">{user.name}</td>
              <td className="px-4 py-4 text-sm text-text-secondary">{user.email}</td>
              <td className="px-4 py-4 text-sm">
                <AdminStatusBadge status={user.status}>{user.status}</AdminStatusBadge>
              </td>
              <td className="px-4 py-4 text-sm text-text-secondary">
                <div>{formatAdminDate(user.created_at)}</div>
                <div className="mt-1 text-xs text-text-muted">Last login {formatAdminRelativeTime(user.last_login_at)}</div>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => navigate(`/admin/users/${user.id}`)}>
                    View
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setStatusDialog({ user, status: 'active' });
                    }}
                  >
                    Activate
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setStatusDialog({ user, status: 'inactive' });
                    }}
                  >
                    Disable
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </div>

      <div className="flex flex-col gap-4 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-text-secondary">
          Page {usersPagination.currentPage} of {usersPagination.totalPages} · {usersPagination.totalRecords} total
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => handlePageChange(Math.max(1, usersPagination.currentPage - 1))}
            disabled={usersPagination.currentPage <= 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => handlePageChange(Math.min(usersPagination.totalPages, usersPagination.currentPage + 1))}
            disabled={usersPagination.currentPage >= usersPagination.totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      {selectedUsers.length > 0 ? (
        <Card
          title={`${selectedUsers.length} selected`}
          subtitle="Apply a status change to all selected users."
        >
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => handleBatchStatusChange('active')}>Mark active</Button>
            <Button variant="secondary" onClick={() => handleBatchStatusChange('inactive')}>
              Mark inactive
            </Button>
            <Button variant="danger" onClick={() => handleBatchStatusChange('suspended')}>
              Suspend
            </Button>
          </div>
        </Card>
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(statusDialog)}
        onClose={() => setStatusDialog(null)}
        onConfirm={() => handleStatusChange(statusDialog?.user?.id, statusDialog?.status)}
        title={statusDialog ? `Set ${statusDialog.user.name} to ${statusDialog.status}?` : 'Update user status'}
        description="This updates the account status using the live backend."
        confirmLabel={statusDialog ? `Set ${statusDialog.status}` : 'Confirm'}
      />
    </div>
  );
}

export default AdminUsersPage;
