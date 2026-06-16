# ADMIN-MISSING-004: Add Page-Level Integration Tests

**Status**: Ready to Start  
**Priority**: 🟡 High  
**Estimate**: 2-3 days  
**Dependencies**: All admin pages implemented

---

## 📋 Objective

Create integration tests for each admin page testing complete user workflows and component interactions.

---

## 🎯 Acceptance Criteria

- [ ] AdminDashboard.test.js created (5+ tests)
- [ ] AdminUsersPage.test.js created (8+ tests)
- [ ] AdminUserDetailPage.test.js created (6+ tests)
- [ ] AdminAuditLogsPage.test.js created (6+ tests)
- [ ] AdminSettingsPage.test.js created (6+ tests)
- [ ] AdminBroadcastPage.test.js created (6+ tests)
- [ ] All workflows tested
- [ ] API calls mocked properly
- [ ] User interactions tested
- [ ] Error states tested
- [ ] All tests passing

---

## 📝 Test Files & Workflows

### 1. AdminDashboard.test.js

**Workflows to test**:
- [ ] Dashboard loads and displays metrics
- [ ] System health data fetches correctly
- [ ] Charts render with data
- [ ] Recent users table shows users
- [ ] Quick action buttons link correctly
- [ ] Auto-refresh works
- [ ] Error state shows with retry

**Test count**: 7 tests

### 2. AdminUsersPage.test.js

**Workflows to test**:
- [ ] Users list loads on mount
- [ ] Search filters users (debounced)
- [ ] Status filter works
- [ ] Pagination works
- [ ] Sorting works on columns
- [ ] Selecting users enables batch actions
- [ ] Batch status change works
- [ ] Click user navigates to detail

**Test count**: 8 tests

### 3. AdminUserDetailPage.test.js

**Workflows to test**:
- [ ] User detail loads from URL param
- [ ] Statistics display correctly
- [ ] Recent activity shows
- [ ] Edit profile modal opens
- [ ] Status change modal opens
- [ ] Send notification modal opens

**Test count**: 6 tests

### 4. AdminAuditLogsPage.test.js

**Workflows to test**:
- [ ] Audit logs load on mount
- [ ] Filter by action works
- [ ] Filter by user works
- [ ] Date range filter works
- [ ] Expand log details works
- [ ] Export CSV works

**Test count**: 6 tests

### 5. AdminSettingsPage.test.js

**Workflows to test**:
- [ ] Settings load on mount
- [ ] Settings grouped correctly
- [ ] Change detection works
- [ ] Save changes works
- [ ] Cancel reverts changes
- [ ] Error handling works

**Test count**: 6 tests

### 6. AdminBroadcastPage.test.js

**Workflows to test**:
- [ ] Form loads with empty state
- [ ] Recipients selection works
- [ ] Type/priority selection works
- [ ] Preview shows notification
- [ ] Send confirmation works
- [ ] Broadcast history shows

**Test count**: 6 tests

---

## 💻 Test Template

```javascript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import AdminUsersPage from '../AdminUsersPage';
import useAdminStore from '../../store/adminStore';
import * as adminService from '../../services/adminService';

jest.mock('../../services/adminService');
jest.mock('../../store/adminStore');

describe('AdminUsersPage Integration', () => {
  const mockUsers = [
    { id: 1, name: 'John', email: 'john@test.com', status: 'active' },
    { id: 2, name: 'Jane', email: 'jane@test.com', status: 'inactive' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: mockUsers,
        usersLoading: false,
        usersError: null,
        usersPagination: {
          currentPage: 1,
          totalPages: 5,
          totalRecords: 100,
        },
        fetchAdminUsers: jest.fn(),
        updateUserStatus: jest.fn(),
        setUsersFilter: jest.fn(),
      };
      return selector(store);
    });
  });

  it('loads and displays users on mount', async () => {
    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });
  });

  it('filters users when search input changes', async () => {
    const user = userEvent.setup();
    const mockSetFilter = jest.fn();
    
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: mockUsers,
        usersLoading: false,
        usersError: null,
        setUsersFilter: mockSetFilter,
        // ... other store properties
      };
      return selector(store);
    });

    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    const searchInput = screen.getByPlaceholderText(/search/i);
    
    // Debounce delay
    await user.type(searchInput, 'john');
    
    await waitFor(() => {
      expect(mockSetFilter).toHaveBeenCalledWith('search', 'john');
    }, { timeout: 500 });
  });

  it('updates user status when button clicked', async () => {
    const user = userEvent.setup();
    const mockUpdateStatus = jest.fn().mockResolvedValue(true);
    
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: mockUsers,
        usersLoading: false,
        updateUserStatus: mockUpdateStatus,
        // ... other store properties
      };
      return selector(store);
    });

    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    const statusButton = screen.getByLabelText(/change status/i);
    await user.click(statusButton);

    // Should show confirmation or modal
    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalled();
    });
  });

  it('paginates to next page', async () => {
    const user = userEvent.setup();
    const mockFetch = jest.fn();
    
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: mockUsers,
        usersPagination: { currentPage: 1, totalPages: 5 },
        fetchAdminUsers: mockFetch,
        // ... other store properties
      };
      return selector(store);
    });

    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    const nextButton = screen.getByLabelText(/next page/i);
    await user.click(nextButton);

    expect(mockFetch).toHaveBeenCalledWith(2, expect.any(Object));
  });

  it('navigates to user detail on row click', async () => {
    const user = userEvent.setup();
    
    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    const userLink = screen.getByText('John');
    await user.click(userLink);

    // Should navigate to /admin/users/1
    // Verify in URL or use mockNavigate
  });

  it('shows error state when fetch fails', async () => {
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: [],
        usersLoading: false,
        usersError: 'Failed to fetch users',
      };
      return selector(store);
    });

    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Failed to fetch users/i)).toBeInTheDocument();
  });

  it('shows loading state when fetching', () => {
    useAdminStore.mockImplementation((selector) => {
      const store = {
        users: [],
        usersLoading: true,
        usersError: null,
      };
      return selector(store);
    });

    render(
      <BrowserRouter>
        <AdminUsersPage />
      </BrowserRouter>
    );

    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });
});
```

---

## 🧪 Setup Requirements

### Dependencies
- React Testing Library
- jest
- userEvent
- BrowserRouter for navigation

### Mock Setup
```javascript
jest.mock('../../services/adminService');
jest.mock('../../store/adminService');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useParams: jest.fn(),
}));
```

### Common Test Patterns

**Loading state:**
```javascript
it('shows loader while loading', () => {
  useAdminStore.mockReturnValue({ usersLoading: true });
  render(<AdminUsersPage />);
  expect(screen.getByTestId('loader')).toBeInTheDocument();
});
```

**Error state:**
```javascript
it('shows error with retry', async () => {
  const user = userEvent.setup();
  useAdminStore.mockReturnValue({ usersError: 'Network error' });
  render(<AdminUsersPage />);
  
  const retryButton = screen.getByRole('button', { name: /retry/i });
  await user.click(retryButton);
});
```

**User interactions:**
```javascript
it('calls action on user interaction', async () => {
  const user = userEvent.setup();
  const mockAction = jest.fn();
  
  render(<AdminUsersPage />);
  await user.click(screen.getByRole('button', { name: /save/i }));
  
  expect(mockAction).toHaveBeenCalled();
});
```

---

## ✅ Definition of Done

- [ ] All 6 page test files created
- [ ] 6+ tests per page (36+ total)
- [ ] All tests passing
- [ ] API calls properly mocked
- [ ] User interactions tested
- [ ] Error states tested
- [ ] Loading states tested
- [ ] Navigation tested
- [ ] No console errors
- [ ] Code reviewed
- [ ] Merged to main

---

## 💡 Testing Tips

1. Mock the store and API calls
2. Test user workflows, not implementation
3. Use BrowserRouter for navigation
4. Test loading and error states
5. Verify API calls with correct params
6. Test user interactions with userEvent
7. Use waitFor for async operations
8. Mock useNavigate if testing navigation
9. Mock useParams for route params
10. Test accessibility while you're at it

---

**Previous Ticket**: ADMIN-MISSING-003 ✅  
**Next Ticket**: ADMIN-MISSING-005 (E2E Tests)

