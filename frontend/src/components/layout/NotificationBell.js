import { useEffect, useRef, useState } from 'react';
import useNotificationStore from '../../store/notificationStore';
import { startNotificationPolling } from '../../services/notifications';
import { classNames } from '../../utils/classNames';
import NotificationPanel from './NotificationPanel';

function NotificationBell() {
  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const { unreadCount, fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchNotifications().catch(() => null);
  }, [fetchNotifications]);

  useEffect(() => {
    const stopPolling = startNotificationPolling(() => {
      fetchNotifications().catch(() => null);
    });

    return stopPolling;
  }, [fetchNotifications]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="notification-bell-container relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className={classNames(
          'relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full p-2 text-text-secondary transition hover:bg-surfaceMuted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400'
        )}
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 ? (
          <span className="absolute right-0 top-0 inline-flex min-h-5 min-w-5 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold leading-none text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? <NotificationPanel onClose={() => setIsOpen(false)} /> : null}
    </div>
  );
}

export default NotificationBell;
