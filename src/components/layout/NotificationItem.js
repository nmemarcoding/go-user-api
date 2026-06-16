import { useMemo } from 'react';
import useNotificationStore from '../../store/notificationStore';
import { classNames } from '../../utils/classNames';
import { parseTimestamp } from '../../utils/formatters';

const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const timeUnits = [
  { limit: 60, unit: 'second', divisor: 1 },
  { limit: 3600, unit: 'minute', divisor: 60 },
  { limit: 86400, unit: 'hour', divisor: 3600 },
  { limit: 2592000, unit: 'day', divisor: 86400 },
  { limit: 31536000, unit: 'month', divisor: 2592000 },
  { limit: Infinity, unit: 'year', divisor: 31536000 },
];

const getNotificationIcon = (type) => {
  switch (type) {
    case 'workout_completed':
      return '🏋️';
    case 'personal_record':
      return '🏆';
    case 'goal_achieved':
      return '🎯';
    case 'friend_activity':
      return '👥';
    default:
      return '📢';
  }
};

const formatRelativeTime = (value) => {
  const date = parseTimestamp(value);

  if (!date || Number.isNaN(date.getTime())) {
    return 'Just now';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 10) {
    return 'Just now';
  }

  const segment = timeUnits.find((item) => diffSeconds < item.limit);
  if (!segment) {
    return 'Just now';
  }

  const amount = Math.max(1, Math.floor(diffSeconds / segment.divisor));
  return relativeTimeFormatter.format(-amount, segment.unit);
};

function NotificationItem({ notification }) {
  const { markNotificationAsRead, removeNotification } = useNotificationStore();

  const isUnread = !notification?.read_at;
  const icon = useMemo(() => getNotificationIcon(notification?.type), [notification?.type]);

  const handleMarkAsRead = async () => {
    if (isUnread && notification?.id !== undefined && notification?.id !== null) {
      await markNotificationAsRead(notification.id);
    }
  };

  const handleDelete = async (event) => {
    event.stopPropagation();
    if (notification?.id !== undefined && notification?.id !== null) {
      await removeNotification(notification.id);
    }
  };

  const handleKeyDown = async (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      await handleMarkAsRead();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={notification?.title ? `Notification: ${notification.title}` : 'Notification'}
      onClick={handleMarkAsRead}
      onKeyDown={handleKeyDown}
      className={classNames(
        'group relative cursor-pointer border-b border-border px-4 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400',
        isUnread ? 'bg-brand-50 hover:bg-brand-100' : 'bg-surface hover:bg-surfaceMuted'
      )}
    >
      {isUnread ? <span className="absolute left-0 top-0 h-full w-1 bg-brand-400" /> : null}

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
          <span aria-hidden="true">{icon}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className={classNames('text-sm text-text-primary', isUnread ? 'font-semibold' : 'font-medium')}>
                {notification?.title || 'Notification'}
              </p>
              <p
                className="mt-1 text-sm leading-6 text-text-secondary"
                style={{
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                }}
              >
                {notification?.body || 'You have a new notification.'}
              </p>
              <p className="mt-1 text-xs font-medium text-text-muted">
                {formatRelativeTime(notification?.created_at)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDelete}
              className="rounded-full p-2 text-text-muted opacity-100 transition hover:bg-white hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 md:opacity-0 md:group-hover:opacity-100"
              aria-label="Delete notification"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotificationItem;
