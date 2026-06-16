# ADMIN-TICKET-009: Admin Routes & Navigation

**Status**: Ready to Start (After ADMIN-TICKET-008)  
**Priority**: 🔴 Critical  
**Estimate**: 1 day  
**Dependencies**: ADMIN-TICKET-003 through ADMIN-TICKET-008 ✅

---

## 📋 Objective

Add admin routes to the application and integrate admin navigation into the app header/sidebar. Enable navigation to all admin features.

---

## 🎯 Acceptance Criteria

- [ ] Admin routes added to AppRoutes
- [ ] All admin pages have proper route paths
- [ ] Admin-only route guard implemented
- [ ] Admin navigation menu/sidebar added
- [ ] Admin link added to user menu
- [ ] Navigation items link correctly
- [ ] Proper breadcrumbs on admin pages
- [ ] Back buttons navigate correctly
- [ ] Mobile navigation works
- [ ] No console errors
- [ ] Responsive navigation
- [ ] Accessible navigation

---

## 📝 Task 1: Add Admin Routes

**File**: `src/routes/AppRoutes.js`

### Routes to Add

```javascript
// Admin Dashboard Routes (inside protected routes)
<Route path="/admin" element={<AdminLayout />}>
  <Route index element={<AdminDashboard />} />
  <Route path="users" element={<AdminUsersPage />} />
  <Route path="users/:userId" element={<AdminUserDetailPage />} />
  <Route path="audit-logs" element={<AdminAuditLogsPage />} />
  <Route path="settings" element={<AdminSettingsPage />} />
  <Route path="broadcast" element={<AdminBroadcastPage />} />
</Route>
```

### AdminLayout Component

Create `src/layouts/AdminLayout.js`:
- Sidebar navigation
- Breadcrumbs
- Page content area
- Responsive behavior

---

## 📝 Task 2: Update AppHeader

**File**: `src/components/layout/AppHeader.js`

### Add Admin Link

In user menu dropdown, add:
```javascript
{isAdmin && (
  <a href="/admin" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
    📊 Admin Dashboard
  </a>
)}
```

---

## 📝 Task 3: Create Admin Navigation

**File**: `src/components/admin/AdminSidebar.js`

### Navigation Items

1. **Dashboard**
   - Path: `/admin`
   - Icon: 📊

2. **User Management**
   - Path: `/admin/users`
   - Icon: 👥

3. **Audit Logs**
   - Path: `/admin/audit-logs`
   - Icon: 📋

4. **System Settings**
   - Path: `/admin/settings`
   - Icon: ⚙️

5. **Broadcast**
   - Path: `/admin/broadcast`
   - Icon: 📢

---

## 💻 Implementation Details

### AdminLayout Component

```javascript
// src/layouts/AdminLayout.js

import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminBreadcrumbs from '../components/admin/AdminBreadcrumbs';

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Breadcrumbs */}
        <AdminBreadcrumbs />

        {/* Page Content */}
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
```

### AdminSidebar Component

```javascript
// src/components/admin/AdminSidebar.js

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const adminMenuItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊' },
  { path: '/admin/users', label: 'User Management', icon: '👥' },
  { path: '/admin/audit-logs', label: 'Audit Logs', icon: '📋' },
  { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  { path: '/admin/broadcast', label: 'Broadcast', icon: '📢' },
];

export default function AdminSidebar() {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Hamburger */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-gray-900 text-white rounded"
      >
        ☰
      </button>

      {/* Sidebar */}
      <div
        className={`fixed md:static top-0 left-0 h-screen w-64 bg-gray-900 text-white transform md:transform-none transition-transform ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } z-40`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold">🔐 Admin</h2>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          {adminMenuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                isActive(item.path)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <Link
            to="/"
            className="flex items-center gap-2 text-gray-300 hover:text-white text-sm"
          >
            ← Back to App
          </Link>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
```

### AdminBreadcrumbs Component

```javascript
// src/components/admin/AdminBreadcrumbs.js

import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function AdminBreadcrumbs() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  const breadcrumbs = [
    { path: '/admin', label: 'Dashboard' },
  ];

  // Build breadcrumbs from path
  let currentPath = '';
  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    if (segment !== 'admin') {
      const label = segment
        .replace(/-/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      breadcrumbs.push({ path: currentPath, label });
    }
  });

  return (
    <div className="bg-white border-b p-4 ml-0 md:ml-64">
      <nav className="flex items-center gap-2 text-sm">
        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={breadcrumb.path}>
            {index > 0 && <span className="text-gray-400">/</span>}
            <Link
              to={breadcrumb.path}
              className="text-blue-600 hover:text-blue-800"
            >
              {breadcrumb.label}
            </Link>
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
}
```

### Update AppHeader for Admin Link

```javascript
// In src/components/layout/AppHeader.js

// In the user menu dropdown:
import { useAuth } from '../context/AuthContext'; // or your auth context

// Inside component:
const { user } = useAuth();
const isAdmin = user?.role === 'admin'; // or however you track admin status

// In the dropdown menu JSX:
{isAdmin && (
  <>
    <hr className="my-2" />
    <Link
      to="/admin"
      className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
    >
      <span>📊</span>
      <span>Admin Dashboard</span>
    </Link>
  </>
)}
```

---

## 🔗 File Changes

### Files to Create
- `src/layouts/AdminLayout.js`
- `src/components/admin/AdminSidebar.js`
- `src/components/admin/AdminBreadcrumbs.js`

### Files to Modify
- `src/routes/AppRoutes.js` - Add admin routes
- `src/components/layout/AppHeader.js` - Add admin link

---

## 🧪 Testing Checklist

- [ ] Admin routes load correctly
- [ ] Navigation items link to correct pages
- [ ] Active navigation item highlights
- [ ] Sidebar responsive on mobile
- [ ] Breadcrumbs display correctly
- [ ] Back to app link works
- [ ] Admin link appears in header menu
- [ ] Only admins can access admin pages
- [ ] Non-admins redirected (if guard implemented)
- [ ] No console errors
- [ ] Responsive navigation
- [ ] Keyboard navigation works

---

## ♿ Accessibility

- [ ] Navigation semantic
- [ ] Links have proper labels
- [ ] Focus indicators visible
- [ ] Mobile menu keyboard accessible
- [ ] Breadcrumbs descriptive
- [ ] ARIA-labels where needed

---

## 📱 Responsive Design

- [ ] Desktop: Sidebar visible
- [ ] Tablet: Sidebar visible
- [ ] Mobile: Hamburger menu
- [ ] Mobile: Full-screen menu on toggle

---

## ✅ Definition of Done

- [ ] All routes added
- [ ] Navigation components created
- [ ] Admin header link added
- [ ] All pages accessible
- [ ] Fully responsive
- [ ] Accessible
- [ ] No console errors
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use consistent navigation structure
2. Highlight active nav items
3. Make mobile navigation responsive
4. Use breadcrumbs for wayfinding
5. Ensure admin guard is working

---

## 🚀 Deployment Notes

After this ticket:
1. ✅ All admin components built
2. ✅ Routes configured
3. ✅ Navigation integrated
4. → ADMIN-TICKET-010: Testing & QA
5. → Deployment

---

**Previous Tickets**: ADMIN-TICKET-003 through ADMIN-TICKET-008 ✅  
**Next Ticket**: ADMIN-TICKET-010 (Testing & QA)

