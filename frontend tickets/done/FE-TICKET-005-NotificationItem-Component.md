# FE-TICKET-005: Create NotificationItem Component

**Status**: Ready to Start (After FE-TICKET-002)  
**Priority**: 🟡 High  
**Estimate**: 1 day  
**Dependencies**: FE-TICKET-001, FE-TICKET-002 ✅

---

## 📋 Objective

Create the individual notification item component that displays within the NotificationPanel.

---

## 🎯 Acceptance Criteria

- [ ] Component file created: `src/components/layout/NotificationItem.js`
- [ ] Notification displays with icon, title, message, timestamp
- [ ] Icons vary by notification type
- [ ] Unread notifications highlighted (light blue background)
- [ ] Click marks as read
- [ ] Delete button visible on hover
- [ ] Delete removes notification
- [ ] Timestamp formatted as relative time ("2 hours ago")
- [ ] Responsive design
- [ ] Proper styling

---

## 🎨 Visual Design

```
┌─────────────────────────────────────┐
│ 🏋️  Workout Completed!              ✕│  ← Unread (blue background)
│     You completed your chest day     │
│     workout.                         │
│     2 hours ago                      │
└─────────────────────────────────────┘

vs

┌─────────────────────────────────────┐
│ 🏆  Personal Record!                │  ← Read (white background)
│     New PR on bench press: 100kg     │
│     3 days ago                       │
└─────────────────────────────────────┘
```

---

## 💻 Component Structure

### Props
```javascript
{
  notification: {
    id: number,
    type: string,           // 'workout_completed', 'personal_record', etc.
    title: string,
    body: string,
    is_read: boolean,
    read_at: string | null,
    created_at: string,     // ISO datetime
  }
}
```

### Uses Store
- `useNotificationStore.markNotificationAsRead`
- `useNotificationStore.removeNotification`

### Local State
None (stateless component)

---

## 📝 Implementation Details

### Features

1. **Notification Icon**
   - Emoji based on notification type
   - getNotificationIcon(type) function
   - Types: workout_completed, personal_record, goal_achieved, friend_activity
   - Default: 📢

2. **Content Layout**
   - Icon (left, 2xl)
   - Title + Body + Timestamp (right)
   - Title: Bold if unread, regular if read
   - Body: Truncated to 2 lines
   - Timestamp: Gray, small text, relative time

3. **Delete Button**
   - X icon on far right
   - Visible always, more prominent on hover
   - Click removes notification

4. **Styling**
   - Background: Blue-50 if unread, white if read
   - Hover: Slightly darker background
   - Padding: px-4 py-3
   - Border-bottom separator
   - Left border indicator for unread (1px blue)

---

## 💻 Code Structure

```javascript
import React from 'react';
import useNotificationStore from '../../store/notificationStore';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationItem({ notification }) {
  const { markNotificationAsRead, removeNotification } = useNotificationStore();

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

  const handleMarkAsRead = async () => {
    if (!notification.read_at) {
      await markNotificationAsRead(notification.id);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    await removeNotification(notification.id);
  };

  const isUnread = !notification.read_at;

  return (
    <div
      onClick={handleMarkAsRead}
      className={`px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors ${
        isUnread ? 'bg-blue-50 hover:bg-blue-100' : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex gap-3">
        {/* Icon */}
        <div className="text-2xl flex-shrink-0">
          {getNotificationIcon(notification.type)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm ${isUnread ? 'font-semibold' : 'font-medium'}`}>
            {notification.title}
          </p>
          <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">
            {notification.body}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {formatDistanceToNow(new Date(notification.created_at), {
              addSuffix: true,
            })}
          </p>
        </div>

        {/* Delete Button */}
        <button
          onClick={handleDelete}
          className="flex-shrink-0 text-gray-400 hover:text-red-600 ml-2"
          aria-label="Delete notification"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {/* Unread Indicator */}
      {isUnread && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />
      )}
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Component renders notification
- [ ] Icon displays based on type
- [ ] Title displays
- [ ] Body message displays (truncated)
- [ ] Timestamp formatted correctly
- [ ] Unread has blue background
- [ ] Read has white background
- [ ] Click marks as read
- [ ] Delete button removes notification
- [ ] e.stopPropagation() works on delete
- [ ] No errors with missing optional fields

---

## ♿ Accessibility

- [ ] aria-label on delete button
- [ ] Focus indicator on hover
- [ ] Delete button keyboard accessible
- [ ] Color not only indication (blue border for unread)

---

## 📦 Dependencies

- `date-fns` (for formatDistanceToNow)
- `useNotificationStore` (FE-TICKET-002)

---

## ✅ Definition of Done

- [ ] Component renders correctly
- [ ] All interactions working
- [ ] Styling polished
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use `line-clamp-2` for message truncation
2. Use `flex-shrink-0` to prevent icon/button from shrinking
3. Use `gap-3` for spacing between elements
4. formatDistanceToNow from date-fns is better than manual formatting
5. Stop propagation on delete to prevent marking as read

---

## 📊 Notification Types

Map these types to icons in getNotificationIcon():
- `workout_completed` → 🏋️
- `personal_record` → 🏆
- `goal_achieved` → 🎯
- `friend_activity` → 👥
- default → 📢

---

**Previous Ticket**: FE-TICKET-002 ✅  
**Next Ticket**: FE-TICKET-006 (NotificationsPage)

