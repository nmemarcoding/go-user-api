# ADMIN-TICKET-006: Audit Logs Viewer

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🟡 High  
**Estimate**: 2 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create a comprehensive audit logs viewer where admins can see all system activities, changes, and user actions with filters and search capabilities.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/AdminAuditLogsPage.js`
- [ ] Audit logs table displays all activities
- [ ] Filter by action type (user_created, user_updated, etc.)
- [ ] Filter by user (who performed the action)
- [ ] Filter by date range
- [ ] Search functionality
- [ ] Pagination for logs
- [ ] Expandable log entries (view details)
- [ ] Export logs (CSV)
- [ ] Real-time updates (auto-refresh option)
- [ ] Loading states
- [ ] Error handling
- [ ] Responsive design
- [ ] Accessible

---

## 🎨 Visual Design

```
┌──────────────────────────────────────────────────────────┐
│ Audit Logs                                               │
│ Total: 4,523 logs                                       │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ [Search]  [Action ▼] [User ▼] [Date Range ▼] [Refresh]│
│                                                          │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Date       | Action          | User | Details      │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ Mar 24 14:30 user_status_changed admin [► View]   │ │
│ │ Mar 24 14:15 user_created    system [► View]      │ │
│ │ Mar 24 13:45 setting_updated admin [► View]       │ │
│ │ Mar 24 13:20 notification_sent admin [► View]     │ │
│ │ Mar 24 12:00 password_reset   user123 [► View]    │ │
│ │ ...                                                 │ │
│ └────────────────────────────────────────────────────┘ │
│                                                          │
│ [Prev] Page 1 of 226 [Next]                           │
│ [Export as CSV]                                        │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### Expanded Log Entry

```
┌────────────────────────────────────────────────────────┐
│ LOG DETAILS                                             │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Action:     user_status_changed                       │
│ Target:     User #1234 (John Doe)                     │
│ Performed By: admin@company.com                       │
│ IP Address: 192.168.1.100                             │
│ Date:       March 24, 2024 at 2:30 PM                │
│                                                        │
│ Changes:                                              │
│ • Status: active → suspended                         │
│ • Reason: Terms of service violation                 │
│                                                        │
│ [Close]                                              │
└────────────────────────────────────────────────────────┘
```

---

## 💻 Implementation Details

### Log Entry Structure
```javascript
{
  id: number,
  action: string,           // 'user_created', 'user_updated', etc.
  target_type: string,      // 'user', 'workout', 'setting', etc.
  target_id: number,
  user_id: number | null,   // Admin who performed action
  details: object | string,
  ip_address: string | null,
  created_at: string,       // ISO datetime
}
```

### Action Types
- `user_created` - New user registration
- `user_updated` - User profile updated
- `user_status_changed` - User status changed
- `password_reset` - Password reset
- `setting_updated` - System setting changed
- `notification_sent` - Notification broadcast
- `login_failed` - Failed login attempt
- `export_created` - Data export
- etc.

---

## 💻 Code Structure

```javascript
// src/pages/AdminAuditLogsPage.js

import React, { useEffect, useState } from 'react';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import AuditLogsTable from '../components/admin/AuditLogsTable';
import AuditLogsFilter from '../components/admin/AuditLogsFilter';
import AuditLogDetail from '../components/admin/AuditLogDetail';
import Pagination from '../components/common/Pagination';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';

export default function AdminAuditLogsPage() {
  const {
    auditLogs,
    auditLogsLoading,
    auditLogsError,
    auditLogsPagination,
    auditLogsFilters,
    fetchAdminAuditLogs,
    setAuditLogsFilter,
    clearAuditLogsError,
  } = useAdminStore();

  const [expandedLog, setExpandedLog] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Initial fetch
  useEffect(() => {
    fetchAdminAuditLogs(1, auditLogsFilters);
  }, []);

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAdminAuditLogs(auditLogsPagination.currentPage, auditLogsFilters);
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, auditLogsPagination.currentPage, auditLogsFilters, fetchAdminAuditLogs]);

  const handleFilterChange = (filterKey, filterValue) => {
    setAuditLogsFilter(filterKey, filterValue);
  };

  const handlePageChange = (newPage) => {
    fetchAdminAuditLogs(newPage, auditLogsFilters);
  };

  const handleExport = async () => {
    // Convert logs to CSV and download
    const csv = convertLogsToCSV(auditLogs);
    downloadCSV(csv, 'audit-logs.csv');
  };

  if (auditLogsLoading && auditLogs.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Audit Logs"
        subtitle={`Total: ${auditLogsPagination.totalRecords} logs`}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {auditLogsError && (
          <ErrorAlert
            title="Error Loading Logs"
            description={auditLogsError}
            onRetry={() => fetchAdminAuditLogs(auditLogsPagination.currentPage)}
          />
        )}

        {/* Filters */}
        <AuditLogsFilter
          filters={auditLogsFilters}
          onFilterChange={handleFilterChange}
          onClear={() => {
            handleFilterChange('action', null);
            handleFilterChange('userId', null);
            handleFilterChange('dateFrom', null);
            handleFilterChange('dateTo', null);
          }}
          autoRefresh={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
        />

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <AuditLogsTable
            logs={auditLogs}
            expandedLog={expandedLog}
            onToggleExpand={setExpandedLog}
            loading={auditLogsLoading}
          />
        </div>

        {/* Expanded Details */}
        {expandedLog && (
          <AuditLogDetail
            log={expandedLog}
            onClose={() => setExpandedLog(null)}
          />
        )}

        {/* Pagination */}
        <Pagination
          currentPage={auditLogsPagination.currentPage}
          totalPages={auditLogsPagination.totalPages}
          onPageChange={handlePageChange}
        />

        {/* Export */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-600">
            Showing {auditLogs.length} of {auditLogsPagination.totalRecords} logs
          </p>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Export as CSV
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Helper Functions

```javascript
// Convert logs to CSV format
function convertLogsToCSV(logs) {
  const headers = ['Date', 'Action', 'User', 'Target', 'Details'];
  const rows = logs.map(log => [
    new Date(log.created_at).toLocaleString(),
    log.action,
    log.user_id || 'system',
    `${log.target_type}#${log.target_id}`,
    typeof log.details === 'string' ? log.details : JSON.stringify(log.details),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

// Download CSV file
function downloadCSV(content, filename) {
  const element = document.createElement('a');
  element.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(content)}`);
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
```

---

## 🧪 Testing Requirements

- [ ] Page renders without errors
- [ ] Audit logs display correctly
- [ ] Filter by action works
- [ ] Filter by user works
- [ ] Filter by date range works
- [ ] Pagination works
- [ ] Expand/collapse log details works
- [ ] Export to CSV works
- [ ] Auto-refresh works
- [ ] Loading state shows
- [ ] Error state shows
- [ ] Search functionality works
- [ ] Responsive table layout
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Table structure semantic
- [ ] Expand buttons keyboard accessible
- [ ] Focus indicators visible
- [ ] Aria-labels on buttons
- [ ] Filter options accessible

---

## 📱 Responsive Design

- [ ] Mobile: Scrollable table
- [ ] Tablet: Simplified columns
- [ ] Desktop: Full layout
- [ ] Expandable details responsive

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)
- `date-fns` (for date formatting)

---

## ✅ Definition of Done

- [ ] Page renders correctly
- [ ] All features working
- [ ] Filters functional
- [ ] Export working
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use expandable rows for detailed information
2. Implement CSV export feature
3. Auto-refresh every 30 seconds (user can toggle)
4. Use consistent action names across the system
5. Store IP addresses and user info for security audits

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-007 (Settings Manager)

