import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Textarea from '../components/forms/Textarea';
import Modal from '../components/modal/Modal';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import AdminWorkoutCalendar from '../components/admin/AdminWorkoutCalendar';
import AdminWorkoutDetailsModal from '../components/admin/AdminWorkoutDetailsModal';
import { useAdminUserWorkoutDetails } from '../hooks/useAdminUserWorkoutDetails';
import { forgotPassword } from '../services/auth';
import useAdminStore from '../store/adminStore';
import { formatAdminDate, formatAdminDateTime, formatAdminRelativeTime, getDisplayNameFromEmail } from '../utils/admin';

function AdminUserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const {
    selectedUser,
    usersLoading,
    usersError,
    fetchAdminUserDetail,
    fetchAdminUserDashboard,
    selectedUserDashboard,
    selectedUserDashboardLoading,
    selectedUserDashboardError,
    updateUserStatus,
  } = useAdminStore();

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusValue, setStatusValue] = useState('active');
  const [statusReason, setStatusReason] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editValues, setEditValues] = useState({ name: '', email: '', bio: '' });
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationValues, setNotificationValues] = useState({
    type: 'announcement',
    title: '',
    body: '',
  });
  const [notificationError, setNotificationError] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetStatus, setResetStatus] = useState('');

  const {
    workoutDetailsOpen,
    selectedWorkoutDetails,
    workoutDetailsLoading,
    handleWorkoutClick,
    closeWorkoutDetails,
  } = useAdminUserWorkoutDetails(userId);

  useEffect(() => {
    fetchAdminUserDetail(Number(userId));
  }, [fetchAdminUserDetail, userId]);

  useEffect(() => {
    if (selectedUser?.id) {
      fetchAdminUserDashboard(Number(userId));
    }
  }, [selectedUser?.id, userId, fetchAdminUserDashboard]);

  useEffect(() => {
    if (selectedUser) {
      setEditValues({
        name: selectedUser.name || getDisplayNameFromEmail(selectedUser.email),
        email: selectedUser.email || '',
        bio: selectedUser.bio || '',
      });
    }
  }, [selectedUser]);

  const stats = useMemo(
    () => [
      { label: 'Total workouts', value: selectedUserDashboard?.total_workouts_completed || 0 },
      { label: 'Completed this week', value: selectedUserDashboard?.week_workouts_completed || 0 },
      { label: 'Training minutes', value: Math.round((selectedUserDashboard?.total_duration_seconds || 0) / 60) },
      { label: 'Current weight', value: selectedUserDashboard?.current_weight ? `${selectedUserDashboard.current_weight} ${selectedUserDashboard.current_weight_unit || 'lb'}` : '—' },
    ],
    [selectedUserDashboard]
  );

  const handleStatusSave = async () => {
    await updateUserStatus(Number(userId), statusValue, statusReason);
    setStatusDialogOpen(false);
    setStatusReason('');
  };

  const handleEditSave = () => {
    // The backend does not currently expose an admin edit-user endpoint.
    // We keep the modal useful by updating the local view until that endpoint lands.
    useAdminStore.setState((state) => ({
      selectedUser: {
        ...state.selectedUser,
        name: editValues.name.trim() || state.selectedUser?.name,
        email: editValues.email.trim() || state.selectedUser?.email,
        bio: editValues.bio.trim(),
      },
    }));
    setEditOpen(false);
  };

  const handleSendNotification = async () => {
    setNotificationError('');

    if (!notificationValues.title.trim()) {
      setNotificationError('Please add a title before sending.');
      return;
    }

    if (!notificationValues.body.trim()) {
      setNotificationError('Please add a message body before sending.');
      return;
    }

    try {
      await useAdminStore.getState().createAdminNotification({
        targetUsers: [Number(userId)],
        type: notificationValues.type,
        title: notificationValues.title,
        body: notificationValues.body,
      });
      setNotificationOpen(false);
      setNotificationValues({ type: 'announcement', title: '', body: '' });
    } catch (error) {
      setNotificationError(error instanceof Error ? error.message : 'Failed to send notification');
    }
  };

  const handleResetPassword = async () => {
    setResetStatus('loading');
    let succeeded = false;
    let failed = false;
    try {
      await forgotPassword({ email: selectedUser.email });
      succeeded = true;
      setResetStatus('sent');
      setResetDialogOpen(false);
    } catch (error) {
      failed = true;
      setResetStatus('error');
    } finally {
      if (!succeeded && !failed) {
        setResetStatus('idle');
      }
    }
  };

  if (usersLoading && !selectedUser) {
    return <Loader label="Loading user detail" />;
  }

  if (!selectedUser) {
    return (
      <EmptyState
        title="User not found"
        message="The selected account could not be loaded."
        actionLabel="Back to users"
        onAction={() => navigate('/admin/users')}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:gap-4 md:gap-6 px-3 sm:px-4 md:px-6 py-4 md:py-6 pb-8 md:pb-12 max-w-full">
      <PageHeader
        eyebrow="Admin"
        title={selectedUser.name || getDisplayNameFromEmail(selectedUser.email)}
        description={selectedUser.email}
        action={
          <Button variant="secondary" onClick={() => navigate('/admin/users')}>
            Back
          </Button>
        }
      />

      {usersError ? (
        <ErrorAlert title="User detail error" description={usersError} onRetry={() => fetchAdminUserDetail(Number(userId))} />
      ) : null}

      {/* Workout Calendar Overview */}
      <Card title="Workout calendar" subtitle="Visual overview of scheduled and completed workouts">
        <AdminWorkoutCalendar dashboard={selectedUserDashboard} loading={selectedUserDashboardLoading} />
      </Card>

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card title="Profile" subtitle="Account details and status.">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <AdminStatusBadge status={selectedUser.status}>{selectedUser.status}</AdminStatusBadge>
              <span className="text-sm text-text-secondary">Joined {formatAdminDate(selectedUser.created_at)}</span>
              <span className="text-sm text-text-secondary">
                Last login {formatAdminRelativeTime(selectedUser.last_login_at)}
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Email</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{selectedUser.email}</p>
              </div>
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Account ID</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">#{selectedUser.id}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => {
                  setStatusValue(selectedUser.status || 'active');
                  setStatusDialogOpen(true);
                }}
              >
                Change status
              </Button>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                Edit profile
              </Button>
              <Button variant="secondary" onClick={() => setNotificationOpen(true)}>
                Send notification
              </Button>
              <Button variant="secondary" onClick={() => setResetDialogOpen(true)}>
                Reset password
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Dashboard" subtitle="Same view as the user sees on their home page.">
          <div className="space-y-4">
            {selectedUserDashboardError && (
              <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-4">
                <p className="text-sm text-red-700">{selectedUserDashboardError}</p>
              </div>
            )}

            {selectedUserDashboardLoading && (
              <div className="rounded-2xl bg-background px-4 py-4">
                <p className="text-sm text-text-secondary">Loading dashboard...</p>
              </div>
            )}

            {!selectedUserDashboardLoading && selectedUserDashboard && (
              <>
                {/* Last Workout */}
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Last workout</p>
                  {selectedUserDashboard.last_workout ? (
                    <div className="mt-3 space-y-2 text-sm text-text-secondary">
                      <p><span className="font-semibold text-text-primary">{selectedUserDashboard.last_workout.name}</span></p>
                      <p>{formatAdminDateTime(selectedUserDashboard.last_workout.completed_at)}</p>
                      <p className="text-xs">{selectedUserDashboard.last_workout.duration_seconds ? Math.round(selectedUserDashboard.last_workout.duration_seconds / 60) : 0} min</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-text-secondary">No workouts yet</p>
                  )}
                </div>

                {/* This Week */}
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">This week</p>
                  <div className="mt-3 space-y-2 text-sm">
                    <p>Workouts: <span className="font-semibold text-text-primary">{selectedUserDashboard.week_workouts_completed || 0} completed</span></p>
                    {selectedUserDashboard.week_workouts_scheduled && (
                      <p>Planned: <span className="font-semibold text-text-primary">{selectedUserDashboard.week_workouts_scheduled}</span></p>
                    )}
                  </div>
                </div>

                {/* Planned Workouts */}
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Upcoming workouts</p>
                  {selectedUserDashboard.upcoming_workouts?.length ? (
                    <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                      {selectedUserDashboard.upcoming_workouts.slice(0, 3).map((workout, idx) => (
                        <li key={idx}>
                          <span className="font-semibold text-text-primary">{workout.name}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-text-secondary">No upcoming workouts</p>
                  )}
                </div>

                {/* Last Login */}
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Last login</p>
                  <p className="mt-2 text-sm text-text-primary font-semibold">
                    {selectedUser.last_login_at ? formatAdminRelativeTime(selectedUser.last_login_at) : 'Never'}
                  </p>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Next Workout */}
      {selectedUserDashboard?.next_workout && (
        <Card title="Next workout" subtitle="User's next scheduled workout">
          <div className="rounded-2xl bg-background px-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Workout</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{selectedUserDashboard.next_workout.name}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Scheduled day</p>
                <p className="mt-2 text-sm font-semibold text-text-primary">{selectedUserDashboard.next_workout.day_scheduled}</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* This Week's Completed Workouts */}
      {selectedUserDashboard?.week_completed_workouts && selectedUserDashboard.week_completed_workouts.length > 0 && (
        <Card title="This week's completed workouts" subtitle={`${selectedUserDashboard.week_completed_workouts.length} workout${selectedUserDashboard.week_completed_workouts.length !== 1 ? 's' : ''}`}>
          <div className="space-y-3">
            {selectedUserDashboard.week_completed_workouts.map((workout, idx) => (
              <button
                key={idx}
                onClick={() => handleWorkoutClick(workout)}
                className="w-full rounded-2xl bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200 px-4 py-4 text-left hover:shadow-md hover:border-green-300 transition-all active:scale-95"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{workout.name}</p>
                    <p className="text-xs text-gray-600 mt-1">{workout.day_scheduled}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatAdminDateTime(workout.completed_at)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-green-700">{Math.round(workout.duration_seconds / 60)} min</p>
                    <p className="text-xs text-green-600 mt-1">→</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card title="Current plan" subtitle="Enrollment and scheduled workout days">
        <div className="space-y-4">
          {selectedUserDashboardLoading && (
            <p className="text-sm text-text-secondary">Loading plan...</p>
          )}

          {!selectedUserDashboardLoading && selectedUserDashboard?.current_plan ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Plan name</p>
                  <p className="mt-2 text-sm font-semibold text-text-primary">{selectedUserDashboard.current_plan.plan_name}</p>
                </div>
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">Status</p>
                  <p className="mt-2 text-sm font-semibold text-text-primary capitalize">{selectedUserDashboard.current_plan.status}</p>
                </div>
              </div>

              {selectedUserDashboard.current_plan.schedule?.length > 0 && (
                <div className="rounded-2xl bg-background px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted mb-3">Scheduled workouts ({selectedUserDashboard.current_plan.days_per_week} days/week)</p>
                  <ul className="space-y-2 text-sm text-text-secondary">
                    {selectedUserDashboard.current_plan.schedule.map((day, idx) => (
                      <li key={idx} className="flex items-center gap-3">
                        <span className="font-semibold text-text-primary">{day.weekday}</span>
                        <span className="text-xs text-text-muted">—</span>
                        <span>{day.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!selectedUserDashboard.current_plan.schedule?.length && (
                <p className="text-sm text-text-secondary rounded-2xl bg-background px-4 py-4">No scheduled workouts</p>
              )}
            </>
          ) : (
            !selectedUserDashboardLoading && (
              <p className="text-sm text-text-secondary rounded-2xl bg-background px-4 py-4">No active plan</p>
            )
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => (
          <Card key={item.label} className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">{item.label}</p>
            <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-text-primary">{item.value}</p>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        description="Local admin editing is available now; backend persistence can be added as a later ticket."
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>Save</Button>
          </div>
        }
      >
        <div className="grid gap-4">
          <Input id="admin-user-name" label="Name" value={editValues.name} onChange={(event) => setEditValues((value) => ({ ...value, name: event.target.value }))} />
          <Input id="admin-user-email" label="Email" value={editValues.email} onChange={(event) => setEditValues((value) => ({ ...value, email: event.target.value }))} />
          <Textarea id="admin-user-bio" label="Bio" rows={4} value={editValues.bio} onChange={(event) => setEditValues((value) => ({ ...value, bio: event.target.value }))} />
        </div>
      </Modal>

      <Modal
        isOpen={notificationOpen}
        onClose={() => {
          setNotificationOpen(false);
          setNotificationError('');
        }}
        title="Send notification"
        description="Send a quick note to this user."
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setNotificationOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendNotification}>Send</Button>
          </div>
        }
      >
        <div className="grid gap-4">
          {notificationError ? (
            <ErrorAlert title="Unable to send notification" description={notificationError} />
          ) : null}
          <Select
            id="admin-user-notification-type"
            label="Type"
            value={notificationValues.type}
            onChange={(event) => {
              setNotificationError('');
              setNotificationValues((value) => ({ ...value, type: event.target.value }));
            }}
          >
            <option value="announcement">Announcement</option>
            <option value="alert">Alert</option>
            <option value="maintenance">Maintenance</option>
            <option value="update">Update</option>
          </Select>
          <Input
            id="admin-user-notification-title"
            label="Title"
            value={notificationValues.title}
            onChange={(event) => {
              setNotificationError('');
              setNotificationValues((value) => ({ ...value, title: event.target.value }));
            }}
          />
          <Textarea
            id="admin-user-notification-body"
            label="Body"
            rows={5}
            value={notificationValues.body}
            onChange={(event) => {
              setNotificationError('');
              setNotificationValues((value) => ({ ...value, body: event.target.value }));
            }}
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={handleStatusSave}
        title={`Change status to ${statusValue}?`}
        description="This updates the account on the backend."
        confirmLabel="Update status"
      >
        <div className="grid gap-4">
          <Select
            id="admin-user-status"
            label="Status"
            value={statusValue}
            onChange={(event) => setStatusValue(event.target.value)}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </Select>
          <Input
            id="admin-user-status-reason"
            label="Reason"
            placeholder="Optional reason"
            value={statusReason}
            onChange={(event) => setStatusReason(event.target.value)}
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleResetPassword}
        title="Send password reset email?"
        description={`A reset email will be sent to ${selectedUser.email}.`}
        confirmLabel="Send reset email"
        loading={resetStatus === 'loading'}
      />

      <AdminWorkoutDetailsModal
        isOpen={workoutDetailsOpen}
        onClose={closeWorkoutDetails}
        loading={workoutDetailsLoading}
        details={selectedWorkoutDetails}
      />
    </div>
  );
}

export default AdminUserDetailPage;
