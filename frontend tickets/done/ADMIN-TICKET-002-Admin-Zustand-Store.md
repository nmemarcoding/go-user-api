# ADMIN-TICKET-002: Admin Zustand Store

**Status**: Ready to Start (After ADMIN-TICKET-001)  
**Priority**: 🔴 Critical  
**Estimate**: 1-2 days  
**Dependencies**: ADMIN-TICKET-001 ✅

---

## 📋 Objective

Create the Zustand state management store for all admin dashboard data. Centralized state management for admin users, audit logs, settings, and notifications.

---

## 🎯 Acceptance Criteria

- [ ] Store file created: `src/store/adminStore.js`
- [ ] All state properties defined
- [ ] All actions implemented
- [ ] Proper error handling in store
- [ ] Integration with adminService
- [ ] Unit tests for store (80%+ coverage)
- [ ] No console errors
- [ ] Ready for component integration

---

## 📊 Store State Structure

```javascript
{
  // Users Management
  users: [],                      // Array of user objects
  selectedUser: null,             // Currently selected user for detail view
  usersLoading: false,
  usersError: null,
  usersPagination: {
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    perPage: 20,
  },
  usersFilters: {
    status: null,                 // 'active', 'inactive', 'suspended', or null
    search: '',                   // Search term
  },

  // Audit Logs
  auditLogs: [],
  auditLogsLoading: false,
  auditLogsError: null,
  auditLogsPagination: {
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    perPage: 50,
  },
  auditLogsFilters: {
    action: null,
    userId: null,
    dateFrom: null,
    dateTo: null,
  },

  // System Settings
  settings: [],
  settingsLoading: false,
  settingsError: null,
  settingsChanged: {},            // Track which settings have been changed

  // Broadcast Notifications
  broadcastNotification: null,    // Current broadcast being created
  broadcastLoading: false,
  broadcastError: null,

  // General Admin State
  adminLoading: false,
  adminError: null,
}
```

---

## 📝 Store Actions

### Users Management Actions

#### `fetchAdminUsers(page = 1, filters = {})`
**Purpose:** Fetch paginated list of users

**Parameters:**
- `page` (number): Page number
- `filters` (object): {status, search}

**Updates:**
- `users` array
- `usersPagination` with new page info
- `usersLoading` state
- `usersError` if error occurs

**Behavior:**
- Sets loading = true
- Calls adminService.getAdminUsers()
- Updates users and pagination
- Sets loading = false
- Catches errors and sets error state

---

#### `fetchAdminUserDetail(userId)`
**Purpose:** Fetch detailed information about a specific user

**Parameters:**
- `userId` (number): User ID

**Updates:**
- `selectedUser` with detailed user info

**Behavior:**
- Sets loading = true
- Calls adminService.getAdminUserDetail()
- Updates selectedUser
- Sets loading = false

---

#### `updateUserStatus(userId, newStatus, reason = '')`
**Purpose:** Change user's status (active/inactive/suspended)

**Parameters:**
- `userId` (number): User ID
- `newStatus` (string): New status
- `reason` (string): Optional reason

**Updates:**
- `users` array with updated user
- `selectedUser` if it's the user being updated

**Behavior:**
- Optimistic update (update local state immediately)
- Call API
- Handle error (revert on failure)

---

#### `setUsersFilter(filterKey, filterValue)`
**Purpose:** Update user list filters and refetch

**Parameters:**
- `filterKey` (string): 'status' or 'search'
- `filterValue` (any): Filter value

**Updates:**
- `usersFilters[filterKey]`
- Refetch users with new filters

---

#### `clearUsersError()`
**Purpose:** Clear any user-related errors

---

### Audit Logs Actions

#### `fetchAdminAuditLogs(page = 1, filters = {})`
**Purpose:** Fetch audit logs with optional filters

**Parameters:**
- `page` (number): Page number
- `filters` (object): {action, userId, dateFrom, dateTo}

**Updates:**
- `auditLogs` array
- `auditLogsPagination`
- `auditLogsLoading` state

---

#### `setAuditLogsFilter(filterKey, filterValue)`
**Purpose:** Update audit logs filters

**Parameters:**
- `filterKey` (string): Filter key
- `filterValue` (any): Filter value

---

#### `clearAuditLogsError()`
**Purpose:** Clear audit logs errors

---

### Settings Actions

#### `fetchAdminSettings()`
**Purpose:** Fetch all system settings

**Updates:**
- `settings` array
- `settingsLoading` state

---

#### `updateAdminSetting(settingKey, newValue)`
**Purpose:** Update a specific setting

**Parameters:**
- `settingKey` (string): Setting key
- `newValue` (any): New value

**Updates:**
- `settings` array with updated setting
- `settingsChanged` to track what changed

**Behavior:**
- Optimistic update
- Call API
- Revert on error

---

#### `resetSettingsChanges()`
**Purpose:** Discard unsaved changes

**Updates:**
- `settingsChanged` to empty object

---

### Broadcast Notification Actions

#### `createAdminNotification(notificationData)`
**Purpose:** Create and send notification to users

**Parameters:**
```javascript
{
  type: string,
  title: string,
  body: string,
  targetUsers: number[] | 'all',
  priority: string,
  scheduledFor: string | null,
}
```

**Updates:**
- `broadcastNotification` with created notification
- `broadcastLoading` state
- `broadcastError` if error

**Behavior:**
- Validate data
- Call API
- Clear form on success

---

#### `resetBroadcastForm()`
**Purpose:** Clear broadcast notification form

---

### Utility Actions

#### `clearAdminError()`
**Purpose:** Clear all admin errors

---

#### `setAdminLoading(loading)`
**Purpose:** Set general admin loading state

---

## 💻 Code Structure

```javascript
// src/store/adminStore.js

import { create } from 'zustand';
import {
  getAdminUsers,
  getAdminUserDetail,
  updateAdminUserStatus,
  getAdminAuditLogs,
  getAdminSettings,
  updateAdminSetting,
  createAdminNotification,
} from '../services/adminService';

export const useAdminStore = create((set, get) => ({
  // ===== State =====
  // Users
  users: [],
  selectedUser: null,
  usersLoading: false,
  usersError: null,
  usersPagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 20 },
  usersFilters: { status: null, search: '' },

  // Audit Logs
  auditLogs: [],
  auditLogsLoading: false,
  auditLogsError: null,
  auditLogsPagination: { currentPage: 1, totalPages: 1, totalRecords: 0, perPage: 50 },
  auditLogsFilters: { action: null, userId: null, dateFrom: null, dateTo: null },

  // Settings
  settings: [],
  settingsLoading: false,
  settingsError: null,
  settingsChanged: {},

  // Broadcast
  broadcastNotification: null,
  broadcastLoading: false,
  broadcastError: null,

  // ===== Users Actions =====
  fetchAdminUsers: async (page = 1, filters = {}) => {
    set({ usersLoading: true, usersError: null });
    try {
      const response = await getAdminUsers(page, 20, filters);
      set({
        users: response.users,
        usersPagination: response.pagination,
        usersLoading: false,
      });
    } catch (error) {
      set({ usersError: error.message, usersLoading: false });
    }
  },

  fetchAdminUserDetail: async (userId) => {
    set({ usersLoading: true, usersError: null });
    try {
      const user = await getAdminUserDetail(userId);
      set({ selectedUser: user, usersLoading: false });
    } catch (error) {
      set({ usersError: error.message, usersLoading: false });
    }
  },

  updateUserStatus: async (userId, newStatus, reason = '') => {
    const { users, selectedUser } = get();
    
    // Optimistic update
    const updatedUsers = users.map(u =>
      u.id === userId ? { ...u, status: newStatus } : u
    );
    set({ users: updatedUsers });

    try {
      await updateAdminUserStatus(userId, newStatus, reason);
      if (selectedUser?.id === userId) {
        set({ selectedUser: { ...selectedUser, status: newStatus } });
      }
    } catch (error) {
      // Revert on error
      set({ users, usersError: error.message });
    }
  },

  setUsersFilter: async (filterKey, filterValue) => {
    const currentFilters = get().usersFilters;
    const newFilters = { ...currentFilters, [filterKey]: filterValue };
    set({ usersFilters: newFilters });
    
    // Refetch with new filters
    await get().fetchAdminUsers(1, newFilters);
  },

  clearUsersError: () => set({ usersError: null }),

  // ===== Audit Logs Actions =====
  fetchAdminAuditLogs: async (page = 1, filters = {}) => {
    set({ auditLogsLoading: true, auditLogsError: null });
    try {
      const response = await getAdminAuditLogs(page, 50, filters);
      set({
        auditLogs: response.logs,
        auditLogsPagination: response.pagination,
        auditLogsLoading: false,
      });
    } catch (error) {
      set({ auditLogsError: error.message, auditLogsLoading: false });
    }
  },

  setAuditLogsFilter: async (filterKey, filterValue) => {
    const currentFilters = get().auditLogsFilters;
    const newFilters = { ...currentFilters, [filterKey]: filterValue };
    set({ auditLogsFilters: newFilters });
    await get().fetchAdminAuditLogs(1, newFilters);
  },

  clearAuditLogsError: () => set({ auditLogsError: null }),

  // ===== Settings Actions =====
  fetchAdminSettings: async () => {
    set({ settingsLoading: true, settingsError: null });
    try {
      const response = await getAdminSettings();
      set({ settings: response.settings, settingsLoading: false });
    } catch (error) {
      set({ settingsError: error.message, settingsLoading: false });
    }
  },

  updateAdminSetting: async (settingKey, newValue) => {
    const { settings, settingsChanged } = get();
    
    // Optimistic update
    const updatedSettings = settings.map(s =>
      s.key === settingKey ? { ...s, value: newValue } : s
    );
    set({
      settings: updatedSettings,
      settingsChanged: { ...settingsChanged, [settingKey]: newValue },
    });

    try {
      await updateAdminSetting(settingKey, newValue);
    } catch (error) {
      // Revert on error
      set({ settings, settingsError: error.message });
    }
  },

  resetSettingsChanges: () => set({ settingsChanged: {} }),

  // ===== Broadcast Actions =====
  createAdminNotification: async (notificationData) => {
    set({ broadcastLoading: true, broadcastError: null });
    try {
      const response = await createAdminNotification(notificationData);
      set({
        broadcastNotification: response.notification,
        broadcastLoading: false,
      });
      return response;
    } catch (error) {
      set({ broadcastError: error.message, broadcastLoading: false });
      throw error;
    }
  },

  resetBroadcastForm: () => set({
    broadcastNotification: null,
    broadcastError: null,
  }),

  // ===== Utility Actions =====
  clearAdminError: () => set({
    usersError: null,
    auditLogsError: null,
    settingsError: null,
    broadcastError: null,
  }),

  setAdminLoading: (loading) => set({ adminLoading: loading }),
}));

export default useAdminStore;
```

---

## 🧪 Testing Requirements

### Unit Tests (80%+ coverage)
- [ ] Initial state correct
- [ ] fetchAdminUsers: Updates state, handles pagination
- [ ] fetchAdminUserDetail: Loads user details correctly
- [ ] updateUserStatus: Optimistic update + API call
- [ ] setUsersFilter: Updates filters and refetches
- [ ] fetchAdminAuditLogs: Pagination and filtering
- [ ] updateAdminSetting: Handles optimistic update
- [ ] createAdminNotification: Validates and sends
- [ ] Error handling for all actions
- [ ] Revert behavior on failures

---

## ✅ Definition of Done

- [ ] Store implemented correctly
- [ ] All actions working
- [ ] State updates properly
- [ ] Error handling in place
- [ ] Unit tests passing (80%+ coverage)
- [ ] No console errors
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use Zustand's set() and get() correctly
2. Implement optimistic updates where applicable
3. Always catch errors and revert state on failure
4. Keep state normalized and flat
5. Use consistent error handling pattern

---

**Previous Ticket**: ADMIN-TICKET-001 ✅  
**Next Ticket**: ADMIN-TICKET-003 (Admin Dashboard Overview)

