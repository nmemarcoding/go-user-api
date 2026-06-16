# ADMIN-TICKET-001: Admin Service Layer

**Status**: Ready to Start  
**Priority**: 🔴 Critical  
**Estimate**: 1-2 days  
**Dependencies**: None (Foundation ticket)

---

## 📋 Objective

Create the service layer for all admin API endpoints. This provides the foundation for all admin dashboard features.

---

## 🎯 Acceptance Criteria

- [ ] Service file created: `src/services/adminService.js`
- [ ] All 7 admin API functions implemented
- [ ] Error handling for all functions
- [ ] Proper request/response handling
- [ ] Unit tests for all functions (80%+ coverage)
- [ ] Proper TypeDoc comments
- [ ] Ready for integration with store

---

## 📝 API Endpoints to Implement

Based on backend routes `/admin/*`:

### 1. **User Management**
- `GET /admin/users` - List all users (paginated)
- `GET /admin/users/{userId}` - Get single user details
- `PATCH /admin/users/{userId}/status` - Update user status (active/inactive/suspended)

### 2. **Audit Logs**
- `GET /admin/audit-logs` - Get system audit logs (paginated)

### 3. **Settings**
- `GET /admin/settings` - Get all system settings
- `PATCH /admin/settings/{settingKey}` - Update specific setting

### 4. **Notifications**
- `POST /admin/notifications` - Create and send notification to users

---

## 💻 Implementation Details

### Function 1: Get All Users
```javascript
async getAdminUsers(page = 1, limit = 20, filters = {})
```
**Parameters:**
- `page` (number): Page number for pagination (default: 1)
- `limit` (number): Records per page (default: 20)
- `filters` (object): Optional filters
  - `status` (string): 'active', 'inactive', 'suspended'
  - `search` (string): Search by name/email

**Returns:**
```javascript
{
  users: [
    {
      id: number,
      name: string,
      email: string,
      status: string,     // 'active', 'inactive', 'suspended'
      created_at: string,
      last_login: string | null,
      workouts_count: number,
      total_exercises: number,
    }
  ],
  pagination: {
    current_page: number,
    total_pages: number,
    total_records: number,
    per_page: number,
  }
}
```

**Error Handling:**
- Invalid page/limit → throw error
- Unauthorized → throw 403
- Network error → throw error with retry hint

---

### Function 2: Get User Details
```javascript
async getAdminUserDetail(userId)
```
**Parameters:**
- `userId` (number): User ID

**Returns:**
```javascript
{
  id: number,
  name: string,
  email: string,
  status: string,
  created_at: string,
  last_login: string | null,
  profile_image_url: string | null,
  bio: string | null,
  
  // User Statistics
  total_workouts: number,
  total_exercises: number,
  total_duration_minutes: number,
  current_weight: number | null,
  goal_weight: number | null,
  
  // Recent Activity
  recent_workouts: [
    {
      id: number,
      name: string,
      date: string,
      duration: number,
      exercises_count: number,
    }
  ],
  
  // Recent Notifications
  recent_notifications: [
    {
      id: number,
      type: string,
      title: string,
      created_at: string,
    }
  ]
}
```

---

### Function 3: Update User Status
```javascript
async updateAdminUserStatus(userId, status, reason = '')
```
**Parameters:**
- `userId` (number): User ID
- `status` (string): New status ('active', 'inactive', 'suspended')
- `reason` (string): Optional reason for status change

**Returns:**
```javascript
{
  success: true,
  message: string,
  user: {
    id: number,
    status: string,
    updated_at: string,
  }
}
```

---

### Function 4: Get Audit Logs
```javascript
async getAdminAuditLogs(page = 1, limit = 50, filters = {})
```
**Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Records per page (default: 50)
- `filters` (object):
  - `action` (string): Filter by action type
  - `user_id` (number): Filter by user
  - `date_from` (string): ISO date
  - `date_to` (string): ISO date

**Returns:**
```javascript
{
  logs: [
    {
      id: number,
      action: string,           // 'user_created', 'user_updated', 'password_reset', etc.
      target_type: string,      // 'user', 'workout', 'setting', etc.
      target_id: number,
      user_id: number | null,   // Admin who performed action
      details: string | object,
      ip_address: string | null,
      created_at: string,
    }
  ],
  pagination: {
    current_page: number,
    total_pages: number,
    total_records: number,
  }
}
```

---

### Function 5: Get Settings
```javascript
async getAdminSettings()
```
**Parameters:** None

**Returns:**
```javascript
{
  settings: [
    {
      key: string,        // 'max_users', 'notification_interval', etc.
      value: string,
      type: string,       // 'string', 'number', 'boolean', 'json'
      description: string,
      updated_at: string,
      updated_by: string, // Admin user ID
    }
  ]
}
```

---

### Function 6: Update Setting
```javascript
async updateAdminSetting(settingKey, value)
```
**Parameters:**
- `settingKey` (string): Setting key
- `value` (any): New value

**Returns:**
```javascript
{
  success: true,
  message: string,
  setting: {
    key: string,
    value: any,
    updated_at: string,
  }
}
```

---

### Function 7: Broadcast Notification
```javascript
async createAdminNotification(notificationData)
```
**Parameters:**
```javascript
{
  type: string,                    // 'announcement', 'alert', 'maintenance', etc.
  title: string,
  body: string,
  target_users: number[] | 'all',  // User IDs or 'all' for broadcast
  priority: string,                // 'low', 'medium', 'high'
  scheduled_for: string | null,    // ISO datetime (optional, for scheduled notifications)
}
```

**Returns:**
```javascript
{
  success: true,
  message: string,
  notification: {
    id: number,
    created_at: string,
    sent_count: number,
    scheduled: boolean,
  }
}
```

---

## 📊 Code Structure

```javascript
// src/services/adminService.js

const API_BASE = '/api';

/**
 * Get paginated list of all users with optional filters
 * @param {number} page - Page number
 * @param {number} limit - Records per page
 * @param {object} filters - Optional filters (status, search)
 * @returns {Promise<object>} Users list with pagination
 */
export async function getAdminUsers(page = 1, limit = 20, filters = {}) {
  // Implementation
}

/**
 * Get detailed information about a specific user
 * @param {number} userId - User ID
 * @returns {Promise<object>} User details with statistics
 */
export async function getAdminUserDetail(userId) {
  // Implementation
}

/**
 * Update user's status (active/inactive/suspended)
 * @param {number} userId - User ID
 * @param {string} status - New status
 * @param {string} reason - Optional reason
 * @returns {Promise<object>} Updated user
 */
export async function updateAdminUserStatus(userId, status, reason = '') {
  // Implementation
}

/**
 * Get paginated audit logs with optional filters
 * @param {number} page - Page number
 * @param {number} limit - Records per page
 * @param {object} filters - Optional filters
 * @returns {Promise<object>} Audit logs with pagination
 */
export async function getAdminAuditLogs(page = 1, limit = 50, filters = {}) {
  // Implementation
}

/**
 * Get all system settings
 * @returns {Promise<object>} System settings
 */
export async function getAdminSettings() {
  // Implementation
}

/**
 * Update a specific system setting
 * @param {string} settingKey - Setting key
 * @param {any} value - New value
 * @returns {Promise<object>} Updated setting
 */
export async function updateAdminSetting(settingKey, value) {
  // Implementation
}

/**
 * Create and broadcast notification to users
 * @param {object} notificationData - Notification details
 * @returns {Promise<object>} Created notification
 */
export async function createAdminNotification(notificationData) {
  // Implementation
}
```

---

## 🧪 Testing Requirements

### Unit Tests (80%+ coverage)
- [ ] getAdminUsers: Valid pagination, filters, error cases
- [ ] getAdminUserDetail: Valid ID, missing ID, network error
- [ ] updateAdminUserStatus: Valid status, invalid status, unauthorized
- [ ] getAdminAuditLogs: Valid pagination, date filters
- [ ] getAdminSettings: Returns all settings
- [ ] updateAdminSetting: Valid update, invalid key
- [ ] createAdminNotification: Valid data, validation errors

### Error Scenarios
- [ ] Network errors caught and logged
- [ ] 401/403 errors handled properly
- [ ] Invalid parameters rejected
- [ ] Rate limiting handled gracefully

---

## 📦 Dependencies

- `axios` (for HTTP requests)
- `date-fns` (for date formatting)

---

## ✅ Definition of Done

- [ ] All 7 functions implemented
- [ ] Proper error handling
- [ ] Unit tests passing (80%+ coverage)
- [ ] TypeDoc comments complete
- [ ] No console errors
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use consistent error handling pattern across all functions
2. Validate parameters before API calls
3. Add try-catch for network errors
4. Log errors for debugging
5. Handle pagination consistently
6. Use proper HTTP methods (GET, PATCH, POST)

---

**Next Ticket**: ADMIN-TICKET-002 (Admin Zustand Store)

