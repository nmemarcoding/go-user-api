# ADMIN-TICKET-003: Admin Dashboard Overview Page

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🔴 Critical  
**Estimate**: 2-3 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create the main admin dashboard page with key metrics, user statistics, system health, and quick action buttons.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/AdminDashboard.js`
- [ ] Dashboard layout with grid system
- [ ] Key metrics cards displayed (total users, active users, new signups today, etc.)
- [ ] System health section (API status, database status)
- [ ] Recent users table with quick actions
- [ ] Quick action buttons (manage users, view logs, settings)
- [ ] Charts for user trends and activity
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Loading states for all data
- [ ] Error handling with retry
- [ ] Accessible
- [ ] No console errors

---

## 🎨 Visual Design

```
┌─────────────────────────────────────────────────────┐
│ ADMIN DASHBOARD                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────┬──────────────┬──────────────┐ │
│  │ Total Users     │ Active Users │ New Today    │ │
│  │ 1,240           │ 982 (79%)    │ 23           │ │
│  └─────────────────┴──────────────┴──────────────┘ │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │ System Status                                │  │
│  │ • API: ✓ Healthy (avg 145ms)               │  │
│  │ • Database: ✓ Healthy (available: 98%)     │  │
│  │ • Cache: ✓ Connected                       │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────┐  ┌──────────────────────┐   │
│  │ User Growth      │  │ Engagement This Week │   │
│  │ [Line Chart]     │  │ [Bar Chart]          │   │
│  └──────────────────┘  └──────────────────────┘   │
│                                                     │
│  ┌────────────────────────────────────────────┐   │
│  │ Recent User Signups                        │   │
│  ├────────────────────────────────────────────┤   │
│  │ Name          | Email         | Actions   │   │
│  │ John Doe      | john@...      | [View] [✓]│  │
│  │ Jane Smith    | jane@...      | [View] [✓]│  │
│  │ Bob Wilson    | bob@...       | [View] [!]│  │
│  └────────────────────────────────────────────┘   │
│                                                     │
│  Quick Actions:                                    │
│  [Manage Users] [View Logs] [Settings] [Broadcast]│
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Page Sections

### 1. **Header Section**
- Title: "Admin Dashboard"
- Subtitle: Current date/time
- Refresh button

### 2. **Key Metrics (4 Cards)**
- **Total Users**: Count of all users
- **Active Users**: Count + percentage of active
- **New Signups Today**: Count of new users today
- **System Uptime**: Percentage uptime this month

### 3. **System Health Status**
- API Status: Healthy/Degraded/Down + response time
- Database Status: Connected + available percentage
- Cache Status: Connected/Disconnected
- Last checked: Timestamp

### 4. **Charts Section (2 Column Grid)**
- **Left**: User Growth Chart (line chart, last 30 days)
- **Right**: Activity This Week (bar chart by day)

### 5. **Recent Users Table**
- Shows last 5-10 new users
- Columns: Name, Email, Status, Signup Date, Actions
- Actions: View Detail, Approve/Verify

### 6. **Quick Actions Footer**
- Buttons linking to key admin features
- [Manage Users] → /admin/users
- [View Logs] → /admin/audit-logs
- [Settings] → /admin/settings
- [Broadcast Notification] → /admin/broadcast

---

## 💻 Implementation Details

### Data Sources

**From Admin Store:**
- `useAdminStore.users` (for recent users)
- `useAdminStore.usersLoading`
- `useAdminStore.usersError`

**From Existing Dashboard Service:**
- Dashboard stats (if available from `/api/dashboard/stats` endpoint)
- System health metrics

### Components to Create
1. **MetricCard** - Reusable card for key metrics
2. **SystemHealthStatus** - Shows system status
3. **ChartSection** - Container for charts
4. **RecentUsersTable** - Table of recent signups
5. **QuickActionsBar** - Footer with action buttons

### Data Fetching
- Fetch users list on mount (first 5-10 records)
- Fetch dashboard stats if available
- Fetch system health
- Set up auto-refresh every 60 seconds (configurable)

---

## 💻 Code Structure

```javascript
// src/pages/AdminDashboard.js

import React, { useEffect, useState } from 'react';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import MetricCard from '../components/admin/MetricCard';
import SystemHealthStatus from '../components/admin/SystemHealthStatus';
import RecentUsersTable from '../components/admin/RecentUsersTable';
import QuickActionsBar from '../components/admin/QuickActionsBar';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';

export default function AdminDashboard() {
  const {
    users,
    usersLoading,
    usersError,
    fetchAdminUsers,
    fetchAdminSettings,
  } = useAdminStore();

  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newUsersToday: 0,
    systemUptime: 95,
  });

  const [systemHealth, setSystemHealth] = useState({
    api: { status: 'healthy', responseTime: 145 },
    database: { status: 'healthy', available: 98 },
    cache: { status: 'connected' },
  });

  const [autoRefresh, setAutoRefresh] = useState(60); // seconds

  useEffect(() => {
    // Initial data fetch
    const loadDashboard = async () => {
      try {
        await fetchAdminUsers(1, { limit: 10 });
        await fetchAdminSettings();
        // Calculate metrics from data
        const activeCount = users.filter(u => u.status === 'active').length;
        const todayCount = users.filter(u => {
          // Check if user created today
          return new Date(u.created_at).toDateString() === 
                 new Date().toDateString();
        }).length;

        setMetrics({
          totalUsers: users.length,
          activeUsers: activeCount,
          newUsersToday: todayCount,
          systemUptime: 95,
        });
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      }
    };

    loadDashboard();

    // Auto-refresh interval
    const interval = setInterval(() => {
      loadDashboard();
    }, autoRefresh * 1000);

    return () => clearInterval(interval);
  }, [fetchAdminUsers, fetchAdminSettings]);

  if (usersLoading && users.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <PageHeader
        title="Admin Dashboard"
        subtitle={`Last updated: ${new Date().toLocaleTimeString()}`}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Errors */}
        {usersError && (
          <ErrorAlert
            title="Error Loading Dashboard"
            description={usersError}
            onRetry={() => fetchAdminUsers(1)}
          />
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            title="Total Users"
            value={metrics.totalUsers}
            icon="👥"
            trend={+2.5}
          />
          <MetricCard
            title="Active Users"
            value={metrics.activeUsers}
            subtitle={`${((metrics.activeUsers / metrics.totalUsers) * 100).toFixed(1)}%`}
            icon="✓"
          />
          <MetricCard
            title="New Today"
            value={metrics.newUsersToday}
            icon="⭐"
          />
          <MetricCard
            title="Uptime"
            value={`${metrics.systemUptime}%`}
            subtitle="This Month"
            icon="📈"
          />
        </div>

        {/* System Health */}
        <div className="mb-8">
          <SystemHealthStatus health={systemHealth} />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">User Growth (30 days)</h3>
            {/* Line Chart Component */}
            <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
              📊 User Growth Chart (use Recharts)
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Activity This Week</h3>
            {/* Bar Chart Component */}
            <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
              📊 Activity Chart (use Recharts)
            </div>
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow mb-8">
          <RecentUsersTable users={users.slice(0, 10)} loading={usersLoading} />
        </div>

        {/* Quick Actions */}
        <QuickActionsBar />
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Page renders without errors
- [ ] All metrics display correctly
- [ ] Charts render properly
- [ ] Recent users table shows data
- [ ] Quick action buttons are clickable
- [ ] Loading state shows while fetching
- [ ] Error state shows when data fails to load
- [ ] Auto-refresh works properly
- [ ] Responsive on mobile/tablet/desktop
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Page structure semantic
- [ ] Buttons have proper labels
- [ ] Focus indicators visible
- [ ] Color contrast adequate
- [ ] Charts have text alternatives

---

## 📱 Responsive Design

- [ ] Mobile: Single column layout
- [ ] Tablet: 2-column layout
- [ ] Desktop: Multi-column grid
- [ ] Charts responsive

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)
- `Recharts` (already installed)
- `date-fns` (for date handling)

---

## ✅ Definition of Done

- [ ] Page renders correctly
- [ ] All sections implemented
- [ ] Data fetching works
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use Recharts for charts (library already available)
2. Keep dashboard lightweight - don't load too much data
3. Implement auto-refresh carefully (cancel on unmount)
4. Show loading states for better UX
5. Make metrics clickable to drill down to detail pages

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-004 (User Management)

