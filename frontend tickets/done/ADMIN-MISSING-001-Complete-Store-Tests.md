# ADMIN-MISSING-001: Complete Admin Store Tests

**Status**: Ready to Start  
**Priority**: 🔴 Critical  
**Estimate**: 1-2 days  
**Dependencies**: ADMIN-TICKET-002 implementation complete

---

## 📋 Objective

Complete the admin store test suite to reach 80%+ coverage with comprehensive test cases for all store actions, state changes, and error scenarios.

---

## 🎯 Acceptance Criteria

- [ ] All store actions have test coverage
- [ ] Happy path tests passing
- [ ] Error path tests passing
- [ ] Edge case tests passing
- [ ] Optimistic update tests working
- [ ] Error rollback tests working
- [ ] State normalization tests passing
- [ ] 80%+ coverage for adminStore.js
- [ ] No console errors during tests
- [ ] All tests passing

---

## 📊 Current Status

**File**: `src/store/__tests__/adminStore.test.js`

Current test cases: 4
- ✅ Initial state
- ✅ Fetch users
- ✅ Update user status (optimistic)
- ✅ Fetch settings

Missing test cases: 16+ needed

---

## 🧪 Required Test Cases

### Users Management Tests (6 tests)

#### 1. fetchAdminUsers - Success
```javascript
it('fetches users with pagination and filters', async () => {
  // Test pagination (page 1, page 2)
  // Test filters (status, search)
  // Verify users array populated
  // Verify pagination state updated
})
```

#### 2. fetchAdminUsers - Validation
```javascript
it('validates pagination parameters', async () => {
  // Test invalid page number (0, -1)
  // Test invalid limit (0, -1, > max)
  // Should reject with error
})
```

#### 3. fetchAdminUserDetail - Success
```javascript
it('fetches single user detail correctly', async () => {
  // Test with valid user ID
  // Verify selectedUser populated
  // Verify all user fields present
  // Verify statistics calculated
})
```

#### 4. updateUserStatus - Optimistic Success
```javascript
it('updates user status with optimistic update', async () => {
  // Set initial users
  // Change status
  // Verify state updates immediately (optimistic)
  // Verify API called
  // Verify final state correct
})
```

#### 5. updateUserStatus - Error Rollback
```javascript
it('reverts status change on API error', async () => {
  // Set initial users
  // Attempt status update that fails
  // Verify state rolled back to original
  // Verify error state set
})
```

#### 6. setUsersFilter - Filter Change
```javascript
it('applies filters and refetches users', async () => {
  // Set users first
  // Apply filter (status, search)
  // Verify filter state updated
  // Verify users refetched with new filters
  // Verify pagination reset to page 1
})
```

### Audit Logs Tests (4 tests)

#### 7. fetchAdminAuditLogs - Success
```javascript
it('fetches audit logs with pagination', async () => {
  // Fetch logs page 1
  // Verify logs array populated
  // Verify pagination state
  // Test pagination (multiple pages)
})
```

#### 8. setAuditLogsFilter - Multiple Filters
```javascript
it('applies multiple filters and refetches', async () => {
  // Apply action filter
  // Apply user filter
  // Apply date range filter
  // Verify all filters applied
  // Verify refetch with all filters
})
```

#### 9. fetchAdminAuditLogs - Error Handling
```javascript
it('handles audit log fetch errors', async () => {
  // Simulate API error
  // Verify error state set
  // Verify empty logs array
  // Verify error can be cleared
})
```

#### 10. Audit Logs Date Range Filter
```javascript
it('filters by date range correctly', async () => {
  // Apply dateFrom filter
  // Apply dateTo filter
  // Verify API called with correct params
  // Verify results filtered
})
```

### Settings Tests (5 tests)

#### 11. fetchAdminSettings - Success
```javascript
it('fetches all system settings', async () => {
  // Fetch settings
  // Verify settings array populated
  // Verify all setting types (string, number, boolean, json)
  // Verify settings grouped
})
```

#### 12. updateAdminSetting - Optimistic Update
```javascript
it('updates setting with optimistic update', async () => {
  // Set initial settings
  // Update one setting
  // Verify state updates immediately
  // Verify settingsChanged tracked
  // Verify API called
})
```

#### 13. updateAdminSetting - Validation
```javascript
it('validates setting values before update', async () => {
  // Test invalid number value
  // Test empty required field
  // Test invalid type
  // Should reject or show error
})
```

#### 14. updateAdminSetting - Error Rollback
```javascript
it('reverts setting on API error', async () => {
  // Update setting successfully
  // Update fails
  // Verify state rolled back
  // Verify error set
})
```

#### 15. resetSettingsChanges - Clear Changes
```javascript
it('clears all changed settings', async () => {
  // Change multiple settings
  // Reset changes
  // Verify settingsChanged empty
  // Verify settings back to original
})
```

### Broadcast Notification Tests (3 tests)

#### 16. createAdminNotification - All Users
```javascript
it('broadcasts notification to all users', async () => {
  // Create notification with targetUsers: 'all'
  // Verify API called with 'all'
  // Verify success response
  // Verify broadcastNotification populated
})
```

#### 17. createAdminNotification - Specific Users
```javascript
it('broadcasts notification to specific users', async () => {
  // Create notification with user ID array
  // Verify API called with correct user IDs
  // Verify success response
})
```

#### 18. createAdminNotification - Scheduled
```javascript
it('schedules notification for future delivery', async () => {
  // Create with scheduledFor date
  // Verify API called with schedule
  // Verify notification marked as scheduled
})
```

### Error Handling Tests (3 tests)

#### 19. Network Error Handling
```javascript
it('handles network errors gracefully', async () => {
  // Simulate network error
  // Verify error state set
  // Verify loading stopped
  // Verify error message displayed
})
```

#### 20. API Error Messages
```javascript
it('captures API error messages', async () => {
  // Simulate API error with message
  // Verify error message captured
  // Verify correct error state
})
```

#### 21. Error Clearing
```javascript
it('can clear errors with clearUsersError/clearAdminError', async () => {
  // Set error state
  // Clear errors
  // Verify error state cleared
})
```

---

## 💻 Implementation Guide

### Test Structure Template

```javascript
import { renderHook, act } from '@testing-library/react';
import useAdminStore from '../adminStore';
import * as adminService from '../../services/adminService';

jest.mock('../../services/adminService');

describe('adminStore - Complete Suite', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Users Actions', () => {
    it('fetches users with pagination and filters', async () => {
      const mockUsers = [
        { id: 1, name: 'John', email: 'john@test.com', status: 'active' },
        { id: 2, name: 'Jane', email: 'jane@test.com', status: 'inactive' },
      ];
      
      adminService.getAdminUsers.mockResolvedValue({
        users: mockUsers,
        pagination: { currentPage: 1, totalPages: 5, totalRecords: 100 },
      });

      const { result } = renderHook(() => useAdminStore());

      await act(async () => {
        await result.current.fetchAdminUsers(1, { status: 'active', search: '' });
      });

      expect(result.current.users).toEqual(mockUsers);
      expect(result.current.usersPagination.currentPage).toBe(1);
      expect(result.current.usersLoading).toBe(false);
    });

    it('validates pagination parameters', async () => {
      const { result } = renderHook(() => useAdminStore());

      await act(async () => {
        // Should handle invalid params gracefully
        await result.current.fetchAdminUsers(0, 20);
      });

      // Verify error handling or validation
    });

    // ... more tests
  });

  describe('Settings Actions', () => {
    it('updates setting with optimistic update', async () => {
      const mockSettings = [
        { key: 'app_name', value: 'OldName', type: 'string' },
      ];
      
      adminService.updateAdminSetting.mockResolvedValue({
        setting: { key: 'app_name', value: 'NewName' },
      });

      const { result } = renderHook(() => useAdminStore());
      
      // Set initial state
      result.current.settings = mockSettings;

      await act(async () => {
        await result.current.updateAdminSetting('app_name', 'NewName');
      });

      // Verify optimistic update occurred
      expect(result.current.settings[0].value).toBe('NewName');
      expect(result.current.settingsChanged['app_name']).toBe('NewName');
    });

    // ... more tests
  });

  // ... more describe blocks for other actions
});
```

---

## 📋 Testing Checklist

### Setup
- [ ] All mocks properly configured
- [ ] Mock data matches actual API responses
- [ ] jest.clearAllMocks() in beforeEach

### Happy Path Tests
- [ ] All actions tested with valid data
- [ ] State updates verified
- [ ] Pagination working
- [ ] Filters applied correctly

### Error Path Tests
- [ ] Network errors handled
- [ ] API errors handled
- [ ] State rollback on error
- [ ] Error messages captured

### Edge Cases
- [ ] Empty arrays
- [ ] Null/undefined values
- [ ] Very large datasets
- [ ] Duplicate operations
- [ ] Rapid sequential calls

### Optimization
- [ ] Optimistic updates working
- [ ] Debouncing preserved
- [ ] No infinite loops
- [ ] Memory not leaking

---

## 🚀 Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run only admin store tests
npm test adminStore

# Watch mode
npm test -- --watch
```

---

## ✅ Definition of Done

- [ ] All 21+ test cases implemented
- [ ] All tests passing
- [ ] 80%+ coverage for adminStore.js
- [ ] No console errors/warnings
- [ ] Code reviewed
- [ ] Merged to main

---

## 💡 Tips

1. Mock API calls consistently
2. Test both loading and non-loading states
3. Test state before and after actions
4. Include error scenarios
5. Use meaningful test names
6. Group related tests with describe blocks
7. Verify error messages are captured
8. Test optimistic updates thoroughly

---

**Previous Ticket**: ADMIN-TICKET-010 ✅  
**Next Ticket**: ADMIN-MISSING-002 (Accessibility Features)

