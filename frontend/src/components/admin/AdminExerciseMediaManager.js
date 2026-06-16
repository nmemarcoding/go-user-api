import { useMemo, useState } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../forms/Input';
import Select from '../forms/Select';
import ConfirmDialog from '../modal/ConfirmDialog';
import EmptyState from '../feedback/EmptyState';
import AdminStatusBadge from './AdminStatusBadge';
import { formatAdminDateTime } from '../../utils/admin';

const mediaTypeOptions = [
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
];

function MediaPreview({ media }) {
  if (media.media_type === 'video') {
    return (
      <video src={media.url} controls className="h-40 w-full rounded-2xl bg-background object-cover" />
    );
  }

  return <img src={media.url} alt="" className="h-40 w-full rounded-2xl bg-background object-cover" />;
}

function AdminExerciseMediaManager({
  media = [],
  loading = false,
  error = null,
  onAddMedia,
  onDeleteMedia,
}) {
  const [draft, setDraft] = useState({
    media_type: 'image',
    url: '',
    sort_order: '1',
  });
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const sortedMedia = useMemo(
    () => [...media].sort((left, right) => Number(left.sort_order || 0) - Number(right.sort_order || 0)),
    [media]
  );

  const handleSubmit = async () => {
    const trimmedUrl = draft.url.trim();
    if (!trimmedUrl) {
      setFormError('Media URL is required.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    try {
      await onAddMedia?.({
        media_type: draft.media_type,
        url: trimmedUrl,
        sort_order: Number(draft.sort_order) || 1,
      });
      setDraft({ media_type: 'image', url: '', sort_order: '1' });
    } catch (submitError) {
      setFormError(submitError?.message || 'Failed to add media.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card
      title="Media"
      subtitle="Attach image or video URLs for this exercise."
      contentClassName="space-y-5"
    >
      <p className="text-sm leading-6 text-text-secondary">
        File storage is not exposed by the current backend, so media is managed as reachable URLs.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto]">
        <Select
          id="exercise-media-type"
          label="Media type"
          value={draft.media_type}
          onChange={(event) => setDraft((current) => ({ ...current, media_type: event.target.value }))}
        >
          {mediaTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Input
          id="exercise-media-url"
          label="Media URL"
          placeholder="https://example.com/exercise.jpg"
          value={draft.url}
          onChange={(event) => setDraft((current) => ({ ...current, url: event.target.value }))}
          error={formError}
        />
        <Input
          id="exercise-media-sort-order"
          label="Sort order"
          type="number"
          min="1"
          step="1"
          value={draft.sort_order}
          onChange={(event) => setDraft((current) => ({ ...current, sort_order: event.target.value }))}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button loading={isSaving} onClick={handleSubmit}>
          Add media
        </Button>
        <Button
          variant="secondary"
          onClick={() => setDraft({ media_type: 'image', url: '', sort_order: '1' })}
        >
          Clear
        </Button>
      </div>

      {loading ? <div className="text-sm text-text-muted">Updating media...</div> : null}
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

      {sortedMedia.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sortedMedia.map((item) => (
            <article key={item.id} className="rounded-[1.35rem] border border-border bg-background p-4">
              <MediaPreview media={item} />
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text-primary">Sort #{item.sort_order}</p>
                  <p className="mt-1 break-all text-xs text-text-muted">{item.url}</p>
                  <p className="mt-2 text-xs text-text-muted">{formatAdminDateTime(item.created_at)}</p>
                </div>
                <AdminStatusBadge status={item.media_type === 'video' ? 'healthy' : 'warning'}>
                  {item.media_type}
                </AdminStatusBadge>
              </div>
              <div className="mt-4">
                <Button variant="danger" fullWidth onClick={() => setDeleteTarget(item)}>
                  Delete media
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No media yet"
          message="Add the first image or video URL to help users recognize the exercise."
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) {
            return;
          }

          await onDeleteMedia?.(deleteTarget);
          setDeleteTarget(null);
        }}
        title={deleteTarget ? `Delete media #${deleteTarget.sort_order}?` : 'Delete media'}
        description="This action cannot be undone."
        confirmLabel="Delete media"
        cancelLabel="Cancel"
        tone="danger"
      >
        {deleteTarget ? <MediaPreview media={deleteTarget} /> : null}
      </ConfirmDialog>
    </Card>
  );
}

export default AdminExerciseMediaManager;
