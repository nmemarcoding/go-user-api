import { useMemo, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Textarea from '../components/forms/Textarea';
import Modal from '../components/modal/Modal';
import ConfirmDialog from '../components/modal/ConfirmDialog';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import AdminUserSearch from '../components/admin/AdminUserSearch';
import useAdminStore from '../store/adminStore';
import { formatAdminDateTime } from '../utils/admin';

const typeOptions = [
  { value: 'announcement', label: 'Announcement' },
  { value: 'alert', label: 'Alert' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'update', label: 'Update' },
  { value: 'news', label: 'News' },
];

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

function AdminBroadcastPage() {
  const { broadcastLoading, broadcastError, createAdminNotification } = useAdminStore();

  const [formData, setFormData] = useState({
    targetMode: 'all',
    selectedUserIds: [],
    type: 'announcement',
    title: '',
    body: '',
    priority: 'medium',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [formError, setFormError] = useState('');

  const previewData = useMemo(
    () => ({
      ...formData,
      targetUsers: formData.targetMode === 'all' ? 'all' : formData.selectedUserIds,
    }),
    [formData]
  );

  const canSend =
    Boolean(formData.type.trim()) &&
    Boolean(formData.title.trim()) &&
    Boolean(formData.body.trim()) &&
    (formData.targetMode === 'all' || formData.selectedUserIds.length > 0);

  const getValidationError = () => {
    if (!formData.type.trim()) {
      return 'Please choose a notification type before sending.';
    }

    if (!formData.title.trim()) {
      return 'Please add a title before sending.';
    }

    if (!formData.body.trim()) {
      return 'Please add a message body before sending.';
    }

    if (formData.targetMode === 'specific' && formData.selectedUserIds.length === 0) {
      return 'Please select at least one user.';
    }

    return '';
  };

  const resetForm = () => {
    setFormError('');
    setFormData({
      targetMode: 'all',
      selectedUserIds: [],
      type: 'announcement',
      title: '',
      body: '',
      priority: 'medium',
    });
  };

  const queueSend = async () => {
    const validationError = getValidationError();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const targetUsers = formData.targetMode === 'all' ? 'all' : formData.selectedUserIds;
    if (targetUsers !== 'all' && targetUsers.length === 0) {
      setFormError('Please select at least one user.');
      return;
    }

    const sendPayload = {
      targetUsers,
      type: formData.type,
      title: formData.title,
      body: formData.body,
      priority: formData.priority,
    };

    try {
      const response = await createAdminNotification(sendPayload);
      setHistory((current) => [
        {
          ...response.notification,
          title: sendPayload.title,
          body: sendPayload.body,
          sent_at: new Date().toISOString(),
          priority: sendPayload.priority,
          targetUsers: sendPayload.targetUsers,
        },
        ...current,
      ]);
      setConfirmOpen(false);
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to send notification');
    }
  };

  if (broadcastLoading && history.length === 0) {
    return <Loader label="Loading broadcast composer" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Broadcast Notification"
        description="Send a message to a single user, many users, or everyone."
      />

      {formError || broadcastError ? (
        <ErrorAlert title="Unable to send notification" description={formError || broadcastError} />
      ) : null}

      <Card>
        <div className="space-y-5">
          {/* Recipients section - stack on mobile */}
          <div className="grid gap-4 md:grid-cols-2">
            <fieldset className="space-y-3 rounded-2xl bg-background px-4 py-4">
              <legend className="text-sm font-semibold text-text-primary">Recipients</legend>
              <label className="flex items-center gap-3 text-sm text-text-secondary">
                <input
                  type="radio"
                  name="broadcast-recipients"
                  checked={formData.targetMode === 'all'}
                  onChange={() => {
                    setFormError('');
                    setFormData((current) => ({ ...current, targetMode: 'all' }));
                  }}
                />
                Send to all users
              </label>
              <label className="flex items-center gap-3 text-sm text-text-secondary">
                <input
                  type="radio"
                  name="broadcast-recipients"
                  checked={formData.targetMode === 'specific'}
                  onChange={() => {
                    setFormError('');
                    setFormData((current) => ({ ...current, targetMode: 'specific' }));
                  }}
                />
                Send to specific users
              </label>
              {formData.targetMode === 'specific' ? (
                <AdminUserSearch
                  selectedUserIds={formData.selectedUserIds}
                  onSelectionChange={(userIds) => {
                    setFormError('');
                    setFormData((current) => ({ ...current, selectedUserIds: userIds }));
                  }}
                />
              ) : null}
            </fieldset>

            {/* Type, Priority, Title - stack on mobile */}
            <div className="space-y-4">
              <Select
                id="admin-broadcast-type"
                label="Type"
                value={formData.type}
                onChange={(event) => {
                  setFormError('');
                  setFormData((current) => ({ ...current, type: event.target.value }));
                }}
              >
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <Select
                id="admin-broadcast-priority"
                label="Priority"
                value={formData.priority}
                onChange={(event) => {
                  setFormError('');
                  setFormData((current) => ({ ...current, priority: event.target.value }));
                }}
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <Input
                id="admin-broadcast-title"
                label="Title"
                value={formData.title}
                onChange={(event) => {
                  setFormError('');
                  setFormData((current) => ({ ...current, title: event.target.value }));
                }}
              />
            </div>
          </div>

          {/* Body textarea - full width */}
          <Textarea
            id="admin-broadcast-body"
            label="Body"
            rows={6}
            value={formData.body}
            onChange={(event) => {
              setFormError('');
              setFormData((current) => ({ ...current, body: event.target.value }));
            }}
          />

          {/* Target summary - full width */}
          <div className="rounded-2xl bg-background px-4 py-4">
            <p className="text-sm font-semibold text-text-primary">Target summary</p>
            <p className="mt-2 text-sm text-text-secondary">
              {formData.targetMode === 'all' ? 'All users' : `${formData.selectedUserIds.length} selected user(s)`}
            </p>
            <p className="mt-2 text-sm text-text-secondary">Will send immediately</p>
          </div>

          {/* Action buttons - full width on mobile, stack vertically */}
          <div className="space-y-2 md:space-y-0 md:flex md:flex-wrap md:gap-3">
            <Button variant="secondary" onClick={() => setPreviewOpen(true)} className="w-full md:w-auto">
              Preview
            </Button>
            <Button variant="secondary" onClick={resetForm} className="w-full md:w-auto">
              Reset
            </Button>
            <Button
              onClick={() => {
                const validationError = getValidationError();
                if (validationError) {
                  setFormError(validationError);
                  return;
                }

                setConfirmOpen(true);
              }}
              loading={broadcastLoading}
              disabled={!canSend}
              className="w-full md:w-auto"
            >
              Send
            </Button>
          </div>
        </div>
      </Card>

      {history.length > 0 ? (
        <Card title="Sent history" subtitle="Recent broadcasts from this session.">
          <div className="space-y-3">
            {history.map((item, index) => (
              <div key={`${item.id || index}`} className="rounded-2xl bg-background px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-text-primary">{item.title}</p>
                  <AdminStatusBadge status={item.priority || 'info'}>{item.priority || 'sent'}</AdminStatusBadge>
                </div>
                <p className="mt-2 text-sm text-text-secondary">{item.body}</p>
                <p className="mt-2 text-xs text-text-muted">
                  {item.sent_at ? formatAdminDateTime(item.sent_at) : 'Just sent'}
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={queueSend}
        title="Send notification now?"
        description={
          formData.targetMode === 'all'
            ? 'This will broadcast to all users.'
            : `This will send to ${formData.selectedUserIds.length} user(s).`
        }
        confirmLabel="Send"
      />

      <Modal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Preview"
        description="How the broadcast will look to users."
        footer={
          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="rounded-2xl bg-background px-4 py-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted">
            {previewData.type}
          </p>
          <p className="mt-2 text-lg font-semibold text-text-primary">{previewData.title || 'Untitled notification'}</p>
          <p className="mt-3 text-sm leading-6 text-text-secondary">{previewData.body || 'Preview text appears here.'}</p>
        </div>
      </Modal>
    </div>
  );
}

export default AdminBroadcastPage;
