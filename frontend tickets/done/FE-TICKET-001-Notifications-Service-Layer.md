# FE-TICKET-001: Create Notifications Service Layer

**Status**: Ready to Start  
**Priority**: 🔴 Critical (Blocker for other tickets)  
**Estimate**: 1-2 days  
**Dependencies**: None

---

## 📋 Objective

Create the API service layer for notifications - all functions needed to communicate with the backend API.

---

## 🎯 Acceptance Criteria

- [ ] Service file created: `src/services/notifications.js`
- [ ] All 7 API functions implemented
- [ ] Proper error handling on all calls
- [ ] Function JSDoc comments added
- [ ] Helper function for polling implemented
- [ ] Unit tests written (min 80% coverage)
- [ ] Exported for use in store and components

---

## 📝 Implementation Details

### Create File: `src/services/notifications.js`

Implement these functions:

```javascript
// 1. Get paginated notifications
export const getNotifications = async (page = 1, limit = 10)
  - GET /notifications?page={page}&limit={limit}
  - Returns: { items: [], total, page, per_page, total_pages }
  - Error handling: Catch and log errors

// 2. Get single notification
export const getNotification = async (notificationId)
  - GET /notifications/{notificationId}
  - Returns: Notification object
  - Error handling: Catch and log errors

// 3. Mark as read
export const markAsRead = async (notificationId)
  - POST /notifications/{notificationId}/read
  - Returns: Updated notification
  - Error handling: Catch and log errors

// 4. Mark as unread
export const markAsUnread = async (notificationId)
  - POST /notifications/{notificationId}/unread
  - Returns: Updated notification
  - Error handling: Catch and log errors

// 5. Mark all as read
export const markAllAsRead = async ()
  - POST /notifications/read-all
  - Returns: Success response
  - Error handling: Catch and log errors

// 6. Delete notification
export const deleteNotification = async (notificationId)
  - DELETE /notifications/{notificationId}
  - Returns: Success response
  - Error handling: Catch and log errors

// 7. Polling helper
export const startNotificationPolling = (onNewNotifications, intervalMs = 30000)
  - Poll getNotifications() every intervalMs
  - Call onNewNotifications(data) when count changes
  - Returns: cleanup function to stop polling
```

---

## 💻 Code Template

```javascript
import api from './api';
import { getResponseData } from './apiHelpers';

const NOTIFICATIONS_ENDPOINT = '/notifications';

export const getNotifications = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(
      `${NOTIFICATIONS_ENDPOINT}?page=${page}&limit=${limit}`
    );
    return getResponseData(response);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

// ... implement other functions similarly
```

---

## 🧪 Testing Requirements

Create `src/services/__tests__/notifications.test.js`:

- [ ] Test getNotifications with valid page/limit
- [ ] Test getNotifications with invalid params
- [ ] Test getNotification with valid ID
- [ ] Test getNotification with invalid ID
- [ ] Test markAsRead success
- [ ] Test markAsUnread success
- [ ] Test markAllAsRead success
- [ ] Test deleteNotification success
- [ ] Test error handling for all functions
- [ ] Test polling starts/stops correctly
- [ ] Verify API calls are made with correct endpoints

---

## 📦 Dependencies

- `axios` (already installed)
- `./api.js` (existing API client)
- `./apiHelpers.js` (existing helper)

---

## 🔗 Blocks

- FE-TICKET-002 (Zustand Store)
- FE-TICKET-003 (NotificationBell Component)

---

## ✅ Definition of Done

- [ ] All functions implemented
- [ ] All error handling in place
- [ ] JSDoc comments on every function
- [ ] Unit tests passing (80%+ coverage)
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use the same pattern as `src/services/auth.js`
2. Error messages should be logged, not thrown silently
3. Polling function should return cleanup function for React useEffect
4. Each function should handle 404, 401, 500 errors
5. Use async/await, not .then() chains

---

## 📞 Questions?

- Check `NOTIFICATIONS_IMPLEMENTATION_EXAMPLE.md` for full code reference
- Review `src/services/auth.js` for pattern examples
- Ask team if API response format is unclear

---

**Next Ticket**: FE-TICKET-002 (Zustand Store)

