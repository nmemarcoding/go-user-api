# FE-TICKET-002: Create Notifications Zustand Store

**Status**: Ready to Start (After FE-TICKET-001)  
**Priority**: 🔴 Critical (Blocker for components)  
**Estimate**: 1-2 days  
**Dependencies**: FE-TICKET-001 ✅

---

## 📋 Objective

Create the Zustand store for managing notification state globally across the app.

---

## 🎯 Acceptance Criteria

- [ ] Store file created: `src/store/notificationStore.js`
- [ ] All state properties initialized
- [ ] All action methods implemented
- [ ] API integration working
- [ ] Local state updates when API succeeds
- [ ] Error handling on API failures
- [ ] Unit tests written (min 80% coverage)
- [ ] Exported and ready for components

---

## 📝 State Properties

```javascript
{
  // Data
  notifications: [],           // Array of notification objects
  unreadCount: 0,              // Number of unread notifications
  
  // UI State
  isLoading: false,            // Loading state for API calls
  error: null,                 // Error message if any
  
  // Pagination
  currentPage: 1,              // Current page number
  totalPages: 1,               // Total pages available
  hasMore: true,               // Whether more pages exist
}
```

---

## 🎬 Actions to Implement

### 1. fetchNotifications(page = 1)
```javascript
// Call notifications.getNotifications(page)
// Success: Update state with data
// Error: Set error message
// Loading: Show loading state
```

### 2. markNotificationAsRead(notificationId)
```javascript
// Call notifications.markAsRead(notificationId)
// Success: Update notification in local array
// Recalculate unreadCount
// Error: Show error message
```

### 3. markAllNotificationsAsRead()
```javascript
// Call notifications.markAllAsRead()
// Success: Update all notifications in array
// Set unreadCount to 0
// Error: Show error message
```

### 4. removeNotification(notificationId)
```javascript
// Call notifications.deleteNotification(notificationId)
// Success: Remove from array
// Recalculate unreadCount
// Error: Show error message
```

### 5. clearError()
```javascript
// Clear error message when needed
```

### 6. loadMore()
```javascript
// Load next page if hasMore is true
// Append to existing notifications array
// Update currentPage and hasMore
```

---

## 💻 Code Template

```javascript
import { create } from 'zustand';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../services/notifications';

const useNotificationStore = create((set, get) => ({
  // State
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  hasMore: true,

  // Actions
  fetchNotifications: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const data = await getNotifications(page, 10);
      const unreadCount = data?.items?.filter(n => !n.read_at).length || 0;
      
      set({
        notifications: page === 1 ? data.items : [...get().notifications, ...data.items],
        unreadCount,
        currentPage: page,
        totalPages: data.total_pages,
        hasMore: page < data.total_pages,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  // ... implement other actions
  
  clearError: () => set({ error: null }),
}));

export default useNotificationStore;
```

---

## 🧪 Testing Requirements

Create `src/store/__tests__/notificationStore.test.js`:

- [ ] Initial state is correct
- [ ] fetchNotifications updates state
- [ ] fetchNotifications appends on page 2+
- [ ] markAsRead updates single notification
- [ ] markAllAsRead updates all notifications
- [ ] removeNotification removes from array
- [ ] unreadCount recalculates correctly
- [ ] Error state is set on API failure
- [ ] clearError works
- [ ] loadMore increments page
- [ ] Pagination variables update correctly

---

## 📦 Dependencies

- `zustand` (already installed)
- `../services/notifications.js` (FE-TICKET-001)

---

## 🔗 Blocks

- FE-TICKET-003 (NotificationBell)
- FE-TICKET-004 (NotificationPanel)
- FE-TICKET-005 (NotificationItem)
- FE-TICKET-006 (NotificationsPage)

---

## ✅ Definition of Done

- [ ] All state properties initialized
- [ ] All action methods implemented
- [ ] API calls integrated
- [ ] Error handling in place
- [ ] Local state syncs with API
- [ ] Unit tests passing (80%+ coverage)
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use the same Zustand pattern as `src/store/authStore.js`
2. Always set loading state before API call
3. Always set error state on catch
4. Update unreadCount whenever notifications change
5. Handle pagination correctly (append vs replace)
6. Test that state updates are immutable

---

## 📊 Unread Count Logic

```javascript
const unreadCount = data?.items?.filter(n => !n.read_at).length || 0;
```

A notification is "unread" if `read_at` is null/undefined.

---

## 🔗 Related Files

- `src/services/notifications.js` (created in FE-TICKET-001)
- `src/store/authStore.js` (reference for pattern)

---

**Previous Ticket**: FE-TICKET-001 ✅  
**Next Ticket**: FE-TICKET-003 (NotificationBell Component)

