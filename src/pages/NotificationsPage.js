import { useEffect } from 'react';
import Button from '../components/ui/Button';
import EmptyState from '../components/feedback/EmptyState';
import Loader from '../components/feedback/Loader';
import PageHeader from '../components/layout/PageHeader';
import NotificationItem from '../components/layout/NotificationItem';
import useNotificationStore from '../store/notificationStore';

function NotificationsPage() {
  const {
    notifications,
    isLoading,
    fetchNotifications,
    markAllNotificationsAsRead,
    unreadCount,
    hasMore,
    loadMore,
  } = useNotificationStore();

  useEffect(() => {
    fetchNotifications().catch(() => null);
  }, [fetchNotifications]);

  return (
    <div className="space-y-5 pb-5">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description={`You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}.`}
        action={
          unreadCount > 0 ? (
            <Button onClick={markAllNotificationsAsRead} className="min-h-11">
              Mark All as Read
            </Button>
          ) : null
        }
      />

      <div className="max-w-2xl">
        {isLoading && notifications.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader label="Loading notifications" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications"
            message="You’re all caught up. New updates will appear here."
          />
        ) : (
          <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-card">
            {notifications.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </div>
        )}

        {hasMore && notifications.length > 0 ? (
          <div className="mt-4 flex justify-center">
            <Button variant="secondary" onClick={loadMore} disabled={isLoading} className="min-h-11">
              {isLoading ? 'Loading...' : 'Load More Notifications'}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default NotificationsPage;
