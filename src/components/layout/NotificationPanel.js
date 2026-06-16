import { useState } from 'react';
import { Link } from 'react-router-dom';
import useNotificationStore from '../../store/notificationStore';
import Button from '../ui/Button';
import EmptyState from '../feedback/EmptyState';
import Loader from '../feedback/Loader';
import NotificationItem from './NotificationItem';

function NotificationPanel({ onClose }) {
  const {
    notifications,
    unreadCount,
    isLoading,
    markAllNotificationsAsRead,
    loadMore,
    hasMore,
  } = useNotificationStore();
  const [filter, setFilter] = useState('all');

  const filteredNotifications =
    filter === 'unread' ? notifications.filter((notification) => !notification?.read_at) : notifications;

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
  };

  const handleViewAll = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Notifications"
      className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-1rem))] overflow-hidden rounded-3xl border border-border bg-surface shadow-card"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surfaceMuted px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Notifications</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-text-primary">Recent activity</h3>
        </div>
        {unreadCount > 0 ? (
          <Button
            variant="secondary"
            onClick={handleMarkAllRead}
            className="h-11 px-3 text-sm"
          >
            Mark all as read
          </Button>
        ) : null}
      </div>

      <div className="border-b border-border px-4">
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Show all notifications"
            onClick={() => setFilter('all')}
            className={`border-b-2 px-1 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
              filter === 'all'
                ? 'border-brand-400 text-text-primary'
                : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            All
          </button>
          <button
            type="button"
            aria-label="Show unread notifications"
            onClick={() => setFilter('unread')}
            className={`border-b-2 px-1 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
              filter === 'unread'
                ? 'border-brand-400 text-text-primary'
                : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {isLoading && notifications.length === 0 ? (
          <div className="flex justify-center px-4 py-10">
            <Loader label="Loading notifications" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="px-4 py-8">
            <EmptyState
              title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
              message="You’re all caught up for now."
            />
          </div>
        ) : (
          <>
            {filteredNotifications.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}

            {hasMore ? (
              <div className="border-t border-border px-4 py-3 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={isLoading}
                  className="min-h-11 rounded-xl px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="border-t border-border bg-surfaceMuted px-4 py-3 text-center">
        <Link
          to="/notifications"
          onClick={handleViewAll}
          className="text-sm font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          View All Notifications →
        </Link>
      </div>
    </div>
  );
}

export default NotificationPanel;
