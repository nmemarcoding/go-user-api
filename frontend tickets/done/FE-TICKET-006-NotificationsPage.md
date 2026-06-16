# FE-TICKET-006: Create NotificationsPage

**Status**: Ready to Start (After FE-TICKET-005)  
**Priority**: 🟡 High  
**Estimate**: 1-2 days  
**Dependencies**: All component tickets (FE-001 through FE-005) ✅

---

## 📋 Objective

Create the full-page notifications view where users can see all their notifications in detail.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/NotificationsPage.js`
- [ ] Page header with title and unread count
- [ ] "Mark all as read" button
- [ ] Loading state displays while fetching
- [ ] Notifications list displays
- [ ] NotificationItem components render
- [ ] Pagination with "Load More" button
- [ ] Empty state when no notifications
- [ ] Page is responsive
- [ ] Properly integrated with AppLayout
- [ ] Accessible

---

## 🎨 Visual Design

```
┌─────────────────────────────────────┐
│ Notifications                       │
│ You have 3 unread notifications    │
│ [Mark All as Read]                 │
├─────────────────────────────────────┤
│                                     │
│  Notification Item 1                │
│  ─────────────────────────────────  │
│  Notification Item 2                │
│  ─────────────────────────────────  │
│  Notification Item 3                │
│  ─────────────────────────────────  │
│                                     │
│  [Load More Notifications]          │
│                                     │
└─────────────────────────────────────┘
```

---

## 💻 Page Structure

### Uses Components
- `PageHeader` (existing)
- `NotificationItem` (FE-TICKET-005)
- `Loader` (existing)
- `EmptyState` (existing)

### Uses Store
- `useNotificationStore` (all actions)

### Effects
- Fetch notifications on mount

---

## 📝 Implementation Details

### Sections

1. **Page Header**
   - Title: "Notifications"
   - Subtitle: "You have X unread notification(s)"
   - Use PageHeader component

2. **Mark All as Read Button**
   - Only show if unreadCount > 0
   - Blue button: "Mark All as Read"
   - Positioned after header

3. **Notifications List**
   - Show loading state if loading
   - Show empty state if empty
   - Map notifications with NotificationItem
   - Each item clickable to mark as read

4. **Load More Button**
   - Show if hasMore = true
   - Centered, blue text
   - Disabled while loading
   - Text: "Load More Notifications"

5. **Responsive Layout**
   - max-w-2xl container
   - Center content
   - Proper padding on mobile

---

## 💻 Code Structure

```javascript
import React, { useEffect } from 'react';
import PageHeader from '../components/layout/PageHeader';
import useNotificationStore from '../store/notificationStore';
import NotificationItem from '../components/layout/NotificationItem';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';

export default function NotificationsPage() {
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
    fetchNotifications();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Notifications"
        subtitle={`You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
      />

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Mark All as Read Button */}
        {unreadCount > 0 && (
          <div className="mb-4">
            <button
              onClick={markAllNotificationsAsRead}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Mark All as Read
            </button>
          </div>
        )}

        {/* Notifications List */}
        {isLoading && notifications.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon="📬"
            title="No Notifications"
            description="You're all caught up! Check back later for updates."
          />
        ) : (
          <>
            <div className="bg-white rounded-lg shadow">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                />
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-4 text-center">
                <button
                  onClick={loadMore}
                  disabled={isLoading}
                  className="px-6 py-2 text-blue-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Loading...' : 'Load More Notifications'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Page renders without crashing
- [ ] Header displays with title
- [ ] Subtitle shows unread count
- [ ] Unread count is accurate
- [ ] "Mark all as read" button appears
- [ ] "Mark all as read" button disappears when count = 0
- [ ] Notifications list displays
- [ ] Loading state shows
- [ ] Empty state shows when no notifications
- [ ] "Load More" button shows when hasMore = true
- [ ] "Load More" button hides when hasMore = false
- [ ] Clicking "Load More" fetches more data
- [ ] Page is responsive (mobile, tablet, desktop)

---

## ♿ Accessibility

- [ ] Page header is semantic
- [ ] Buttons have proper labels
- [ ] Focus indicators visible
- [ ] Color contrast adequate
- [ ] Page readable with screen reader

---

## 📱 Responsive Design

- [ ] Mobile: Full width with padding
- [ ] Tablet: max-w-2xl centered
- [ ] Desktop: max-w-2xl centered
- [ ] Touch-friendly buttons (44px minimum)

---

## 🔗 Dependencies

- `PageHeader` (existing)
- `NotificationItem` (FE-TICKET-005)
- `Loader` (existing)
- `EmptyState` (existing)
- `useNotificationStore` (FE-TICKET-002)

---

## ✅ Definition of Done

- [ ] Page renders correctly
- [ ] All features working
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use PageHeader component for consistency
2. Fetch on mount with useEffect
3. Handle loading and empty states
4. Center content with max-w-2xl
5. bg-gray-50 for page background

---

## 🔗 Next: Integration Ticket

After this, proceed with:
- FE-TICKET-007: Update AppRoutes
- FE-TICKET-008: Add to AppHeader
- FE-TICKET-009: Testing & QA

---

**Previous Ticket**: FE-TICKET-005 ✅  
**Next Ticket**: FE-TICKET-007 (Update AppRoutes)

