# FE-TICKET-003: Create NotificationBell Component

**Status**: Ready to Start (After FE-TICKET-002)  
**Priority**: 🔴 Critical  
**Estimate**: 1-2 days  
**Dependencies**: FE-TICKET-001, FE-TICKET-002 ✅

---

## 📋 Objective

Create the notification bell icon component that displays in the header with unread count badge.

---

## 🎯 Acceptance Criteria

- [ ] Component file created: `src/components/layout/NotificationBell.js`
- [ ] Bell icon renders (SVG)
- [ ] Unread count badge displays
- [ ] Badge only shows if unreadCount > 0
- [ ] Badge shows "99+" for counts > 99
- [ ] Click opens/closes notification panel
- [ ] Click outside panel closes it
- [ ] Polling starts on mount
- [ ] Polling stops on unmount
- [ ] Responsive on mobile
- [ ] Accessible (ARIA labels, keyboard)
- [ ] Unit tests written

---

## 🎨 Visual Design

```
┌─────────────────────┐
│  [BELL ICON] [3]    │  ← Red badge shows unread count
└─────────────────────┘
        │
        ↓ (on click)
    ┌────────────────┐
    │ Notification   │
    │ Panel here     │
    │ (see FE-003)   │
    └────────────────┘
```

---

## 💻 Component Structure

### Props
None (uses Zustand store)

### Uses State/Store
- `useNotificationStore.unreadCount`
- `useNotificationStore.fetchNotifications`

### Manages Local State
- `isOpen` - whether panel is visible

### Effects
1. Fetch notifications on mount
2. Start polling for new notifications
3. Close panel when clicking outside

---

## 📝 Implementation Details

### Features to Implement

1. **Bell Icon**
   - SVG from Heroicons (bell-icon)
   - Size: w-6 h-6
   - Color: gray-600 hover gray-900

2. **Unread Badge**
   - Red background (bg-red-600)
   - White text
   - Positioned absolute top-1 right-1
   - Shows "99+" if count > 99
   - Only visible if unreadCount > 0

3. **Click Handling**
   - Toggle panel open/close
   - Use local state: `const [isOpen, setIsOpen]`

4. **Outside Click Handling**
   - Add click listener on mount if isOpen
   - Check if click is outside `.notification-bell-container`
   - Close panel if outside
   - Remove listener on unmount

5. **Polling**
   - Call `startNotificationPolling()` on mount
   - Store cleanup function
   - Call cleanup on unmount

---

## 💻 Code Structure

```javascript
import React, { useState, useEffect } from 'react';
import useNotificationStore from '../../store/notificationStore';
import NotificationPanel from './NotificationPanel';
import { startNotificationPolling } from '../../services/notifications';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { unreadCount, fetchNotifications } = useNotificationStore();

  // Effect 1: Fetch on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Effect 2: Start polling
  useEffect(() => {
    const cleanup = startNotificationPolling((newData) => {
      // Handle new notifications
    }, 30000);
    return cleanup;
  }, []);

  // Effect 3: Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.notification-bell-container')) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className="notification-bell-container relative">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        {/* SVG Bell Icon */}
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <NotificationPanel onClose={() => setIsOpen(false)} />
      )}
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Component renders without crashing
- [ ] Bell icon displays
- [ ] Badge shows when unreadCount > 0
- [ ] Badge hides when unreadCount === 0
- [ ] Badge shows "99+" when unreadCount > 99
- [ ] Click opens panel (isOpen = true)
- [ ] Click again closes panel (isOpen = false)
- [ ] Clicking outside closes panel
- [ ] fetchNotifications called on mount
- [ ] Polling starts on mount
- [ ] Polling stops on unmount
- [ ] ARIA labels present and correct
- [ ] Keyboard navigation works

---

## ♿ Accessibility Requirements

- [ ] `aria-label="Notifications"`
- [ ] `aria-expanded={isOpen}`
- [ ] Button is focusable (tab navigation)
- [ ] Keyboard support (Enter/Space to toggle)
- [ ] Color not only indication of unread

---

## 📱 Responsive Design

- [ ] Mobile: Button size 44x44px minimum
- [ ] Tablet: Proper spacing
- [ ] Desktop: Positioned in header correctly
- [ ] Panel doesn't overflow screen

---

## 🔗 Dependencies

- `useNotificationStore` (FE-TICKET-002)
- `NotificationPanel` (FE-TICKET-004)
- `startNotificationPolling` (FE-TICKET-001)

---

## 🔗 Used By

- `AppHeader` component (needs integration in FE-TICKET-007)

---

## ✅ Definition of Done

- [ ] Component renders and works
- [ ] All features implemented
- [ ] Fully accessible
- [ ] Responsive on all devices
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use Tailwind classes for styling
2. Bell icon from Heroicons
3. Keep component simple - delegate to NotificationPanel
4. Handle cleanup functions properly in useEffect
5. Test outside click detection carefully

---

## 📊 Component Dependencies

```
NotificationBell
├── useNotificationStore (Zustand)
├── NotificationPanel (FE-TICKET-004)
├── startNotificationPolling (FE-TICKET-001)
└── SVG Icon (inline)
```

---

**Previous Ticket**: FE-TICKET-002 ✅  
**Next Ticket**: FE-TICKET-004 (NotificationPanel Component)

