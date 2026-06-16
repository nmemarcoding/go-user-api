# FE-TICKET-004: Create NotificationPanel Component

**Status**: Ready to Start (After FE-TICKET-002)  
**Priority**: 🔴 Critical  
**Estimate**: 2-3 days  
**Dependencies**: FE-TICKET-001, FE-TICKET-002 ✅

---

## 📋 Objective

Create the dropdown panel that displays notifications when bell is clicked. Shows list of notifications with filtering options.

---

## 🎯 Acceptance Criteria

- [ ] Component file created: `src/components/layout/NotificationPanel.js`
- [ ] Panel renders as dropdown below bell
- [ ] Shows list of notifications
- [ ] Has filter tabs (All / Unread)
- [ ] Shows unread count in "Unread" tab
- [ ] Displays loading state while fetching
- [ ] Shows "No notifications" when empty
- [ ] "Mark all as read" button works
- [ ] Has "Load More" button at bottom
- [ ] "View All" link navigates to full page
- [ ] Responsive design (not overflow)
- [ ] Scroll inside panel (max-height)
- [ ] Properly styled with Tailwind

---

## 🎨 Visual Design

```
┌──────────────────────────────────┐
│  Notifications                   │
│  [All] [Unread (3)]              │
├──────────────────────────────────┤
│  ┌──────────────────────────────┐│
│  │ Notification Item 1          ││
│  │ with message and timestamp   ││
│  ├──────────────────────────────┤│
│  │ Notification Item 2          ││
│  │ with message and timestamp   ││
│  ├──────────────────────────────┤│
│  │ Notification Item 3          ││
│  │ with message and timestamp   ││
│  └──────────────────────────────┘│
│  [Load More]                     │
├──────────────────────────────────┤
│  → View All Notifications        │
└──────────────────────────────────┘
```

---

## 💻 Component Structure

### Props
```javascript
{
  onClose: function  // Called to close the panel
}
```

### Uses State/Store
- `useNotificationStore.notifications`
- `useNotificationStore.unreadCount`
- `useNotificationStore.isLoading`
- `useNotificationStore.markAllNotificationsAsRead`
- `useNotificationStore.loadMore`
- `useNotificationStore.hasMore`

### Manages Local State
- `filter` - 'all' or 'unread'

---

## 📝 Implementation Details

### UI Sections

1. **Header (20px)**
   - Title: "Notifications"
   - "Mark all as read" button (if unreadCount > 0)
   - bg-gray-50, border-b

2. **Filter Tabs (30px)**
   - Two buttons: "All" and "Unread"
   - Active tab has blue underline
   - Show unread count in "Unread" button
   - Border-bottom indicator

3. **Notifications List (max-h-96 overflow-y-auto)**
   - Loading state: Show Loader component
   - Empty state: "No unread notifications" / "No notifications"
   - Map over filtered notifications
   - Each item: `<NotificationItem />`

4. **Load More Button (if hasMore)**
   - Center aligned
   - Text-blue-600
   - Disabled while loading
   - Shows "Loading..." when loading

5. **Footer (20px)**
   - Link to view all notifications
   - Border-t, bg-gray-50
   - "View All Notifications →"

---

## 💻 Code Structure

```javascript
import React, { useState } from 'react';
import useNotificationStore from '../../store/notificationStore';
import NotificationItem from './NotificationItem';
import Loader from '../feedback/Loader';

export default function NotificationPanel({ onClose }) {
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
    filter === 'unread'
      ? notifications.filter((n) => !n.read_at)
      : notifications;

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
  };

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg z-50 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="px-4 py-2 border-b border-gray-100 flex gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
            filter === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
            filter === 'unread'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Unread {unreadCount > 0 && `(${unreadCount})`}
        </button>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {isLoading && filteredNotifications.length === 0 ? (
          <div className="flex justify-center items-center h-32">
            <Loader size="sm" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            <p>
              {filter === 'unread'
                ? 'No unread notifications'
                : 'No notifications'}
            </p>
          </div>
        ) : (
          <>
            {filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
              />
            ))}

            {/* Load More */}
            {hasMore && (
              <button
                onClick={loadMore}
                disabled={isLoading}
                className="w-full px-4 py-2 text-center text-blue-600 hover:bg-gray-50 text-sm font-medium disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 text-center">
        <a
          href="/notifications"
          onClick={onClose}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View All Notifications →
        </a>
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Component renders panel
- [ ] Notifications list displays
- [ ] Filter tabs work (All/Unread)
- [ ] Unread count shown in Unread tab
- [ ] Loading state displays while loading
- [ ] Empty state shows correct message
- [ ] "Mark all as read" button works
- [ ] "Mark all as read" button hidden when no unread
- [ ] "Load More" button appears when hasMore = true
- [ ] "Load More" button hidden when hasMore = false
- [ ] "Load More" disabled while loading
- [ ] Link to "/notifications" works
- [ ] onClose called when navigating away

---

## ♿ Accessibility

- [ ] Tab navigation through buttons
- [ ] Enter/Space activates buttons
- [ ] Focus indicators visible
- [ ] ARIA labels on filter buttons
- [ ] Empty state message clear

---

## 📱 Responsive Design

- [ ] Width: w-96 on desktop
- [ ] Max height: max-h-96 with scroll
- [ ] Padding/margins appropriate
- [ ] Text readable at all sizes
- [ ] Buttons touch-friendly (44px min)

---

## 🔗 Dependencies

- `useNotificationStore` (FE-TICKET-002)
- `NotificationItem` (FE-TICKET-005)
- `Loader` component (existing)

---

## 🔗 Used By

- `NotificationBell` (FE-TICKET-003)

---

## ✅ Definition of Done

- [ ] Panel renders correctly
- [ ] All features working
- [ ] Fully accessible
- [ ] Responsive on all devices
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use `max-h-96 overflow-y-auto` for scrollable list
2. Keep panel width at `w-96` (384px)
3. Position: `absolute right-0 mt-2`
4. Use `z-50` for high z-index
5. Filter state should update immediately

---

**Previous Ticket**: FE-TICKET-002 ✅  
**Next Ticket**: FE-TICKET-005 (NotificationItem Component)

