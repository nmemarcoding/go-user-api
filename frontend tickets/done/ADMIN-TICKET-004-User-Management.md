# ADMIN-TICKET-004: User Management Page

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🔴 Critical  
**Estimate**: 2-3 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create comprehensive user management page where admins can view, search, filter, and manage user accounts and status.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/AdminUsersPage.js`
- [ ] Table displays all users with pagination
- [ ] Search functionality (by name/email)
- [ ] Filter by status (active/inactive/suspended)
- [ ] Sort by columns (name, email, date joined, status)
- [ ] Batch actions (select multiple users)
- [ ] Update user status (active/inactive/suspended)
- [ ] Quick action buttons (view detail, edit status)
- [ ] User count displays
- [ ] Loading states
- [ ] Error handling with retry
- [ ] Responsive table design
- [ ] Accessible

---

## 🎨 Visual Design

```
┌──────────────────────────────────────────────────────────┐
│ User Management                                          │
│ Showing 1-20 of 1,240 users                            │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ [Search: "john"]  [Filter: Status ▼]  [Refresh]       │
│                                                          │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ☐ Name        | Email         | Status    | Date   │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ ☐ John Doe    | john@...      | Active  ✓| 2024..│ │
│ │ ☐ Jane Smith  | jane@...      | Inactive⊘| 2024..│ │
│ │ ☐ Bob Wilson  | bob@...       | Active  ✓| 2024..│ │
│ │ ☐ Mary Brown  | mary@...      | Suspended| 2024..│ │
│ │ ...                                                  │ │
│ └────────────────────────────────────────────────────┘ │
│                                                          │
│ [Prev] Page 1 of 62 [Next]                            │
│                                                          │
│ Batch Actions (2 selected):                           │
│ [Mark Active] [Mark Inactive] [Suspend] [Delete]      │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 📊 Page Components

### 1. **Header Section**
- Title: "User Management"
- User count: "Showing X-Y of Z users"

### 2. **Search & Filter Bar**
- Search input (debounced, searches name/email)
- Status filter dropdown (All, Active, Inactive, Suspended)
- Refresh button
- Clear filters button

### 3. **Users Table**
- Columns: Checkbox, Name, Email, Status, Join Date, Actions
- Sortable columns (click header)
- Row highlighting on hover
- Status indicators (colors for each status)
- Action buttons: View Detail, Quick Status Change

### 4. **Pagination**
- Previous/Next buttons
- Page selector
- Records per page selector (20, 50, 100)
- Total count display

### 5. **Batch Actions (when users selected)**
- Mark Selected as Active
- Mark Selected as Inactive
- Suspend Selected
- Export Selected (CSV)

---

## 💻 Implementation Details

### Data Model
Each user row shows:
```javascript
{
  id: number,
  name: string,
  email: string,
  status: 'active' | 'inactive' | 'suspended',
  created_at: string,
  last_login: string | null,
}
```

### Features

#### Search
- Debounced search (300ms delay)
- Searches name and email
- Case-insensitive
- Updates results in real-time

#### Filtering
- Filter by status
- Multiple filter support
- Persists filter state

#### Sorting
- Click column header to sort
- Ascending/Descending toggle
- Sort indicator (arrow)

#### Batch Operations
- Checkbox to select users
- Select all checkbox in header
- Show/hide batch actions based on selection
- Confirm before batch operations

#### Status Management
- Quick status update via button
- Confirmation dialog for changes
- Optimistic updates
- Revert on error

---

## 💻 Code Structure

```javascript
// src/pages/AdminUsersPage.js

import React, { useEffect, useState, useCallback } from 'react';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import AdminUsersTable from '../components/admin/AdminUsersTable';
import AdminUsersFilter from '../components/admin/AdminUsersFilter';
import Pagination from '../components/common/Pagination';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';

export default function AdminUsersPage() {
  const {
    users,
    usersLoading,
    usersError,
    usersPagination,
    usersFilters,
    fetchAdminUsers,
    updateUserStatus,
    setUsersFilter,
    clearUsersError,
  } = useAdminStore();

  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        setUsersFilter('search', searchTerm);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, setUsersFilter]);

  // Load users on mount
  useEffect(() => {
    fetchAdminUsers(1, usersFilters);
  }, []);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      await updateUserStatus(userId, newStatus);
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const handlePageChange = (newPage) => {
    fetchAdminUsers(newPage, usersFilters);
  };

  const handleFilterChange = (filterKey, filterValue) => {
    setUsersFilter(filterKey, filterValue);
  };

  const handleSelectUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  if (usersLoading && users.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="User Management"
        subtitle={`Showing ${users.length} of ${usersPagination.totalRecords} users`}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {usersError && (
          <ErrorAlert
            title="Error Loading Users"
            description={usersError}
            onRetry={() => fetchAdminUsers(usersPagination.currentPage)}
          />
        )}

        {/* Search & Filter */}
        <AdminUsersFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={usersFilters.status}
          onStatusChange={(status) => handleFilterChange('status', status)}
          onClear={() => {
            setSearchTerm('');
            handleFilterChange('status', null);
          }}
        />

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <AdminUsersTable
            users={users}
            selectedUsers={selectedUsers}
            onSelectUser={handleSelectUser}
            onSelectAll={handleSelectAll}
            onStatusChange={handleStatusChange}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={(column) => {
              if (sortBy === column) {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy(column);
                setSortOrder('asc');
              }
            }}
            loading={usersLoading}
          />
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={usersPagination.currentPage}
          totalPages={usersPagination.totalPages}
          onPageChange={handlePageChange}
        />

        {/* Batch Actions */}
        {selectedUsers.length > 0 && (
          <AdminBatchActions
            selectedCount={selectedUsers.length}
            onMarkActive={async () => {
              for (const userId of selectedUsers) {
                await updateUserStatus(userId, 'active');
              }
              setSelectedUsers([]);
            }}
            onMarkInactive={async () => {
              for (const userId of selectedUsers) {
                await updateUserStatus(userId, 'inactive');
              }
              setSelectedUsers([]);
            }}
            onSuspend={async () => {
              for (const userId of selectedUsers) {
                await updateUserStatus(userId, 'suspended');
              }
              setSelectedUsers([]);
            }}
          />
        )}
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Page renders without errors
- [ ] Table displays users
- [ ] Search functionality works (debounced)
- [ ] Filter by status works
- [ ] Pagination works
- [ ] Sorting by columns works
- [ ] Select single user works
- [ ] Select all users works
- [ ] Status update works
- [ ] Batch actions work
- [ ] Loading state shows
- [ ] Error state shows with retry
- [ ] Responsive table layout
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Checkboxes keyboard accessible
- [ ] Table headers semantic
- [ ] Focus indicators visible
- [ ] Aria-labels on buttons
- [ ] Color not only status indicator

---

## 📱 Responsive Design

- [ ] Mobile: Scrollable table, stacked actions
- [ ] Tablet: Simplified columns
- [ ] Desktop: Full table display

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)
- `date-fns` (for date formatting)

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

1. Debounce search to avoid too many API calls
2. Use checkboxes for batch selection
3. Show confirmation dialogs for batch operations
4. Implement optimistic updates for status changes
5. Keep table sortable for better UX

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-005 (User Detail Page)

