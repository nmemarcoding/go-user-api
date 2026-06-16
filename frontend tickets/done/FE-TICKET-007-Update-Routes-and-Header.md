# FE-TICKET-007: Update Routes & Add NotificationBell to Header

**Status**: Ready to Start (After FE-TICKET-006)  
**Priority**: 🔴 Critical (Final integration)  
**Estimate**: 0.5-1 day  
**Dependencies**: FE-001 through FE-006 ✅

---

## 📋 Objective

Integrate the notifications feature into the app by adding routes and adding the notification bell to the header.

---

## 🎯 Acceptance Criteria

- [ ] `/notifications` route added to AppRoutes
- [ ] Route renders NotificationsPage
- [ ] NotificationBell imported in AppHeader
- [ ] NotificationBell rendered in header navigation
- [ ] Bell positioned correctly in header
- [ ] Bell functional (can open/close panel)
- [ ] Navigation works (go to /notifications)
- [ ] No errors in console
- [ ] Responsive on mobile

---

## 📝 Task 1: Update Routing

**File**: `src/routes/AppRoutes.js`

### Add Import
```javascript
import NotificationsPage from '../pages/NotificationsPage';
```

### Add Route
Add this to the protected routes (inside Router):
```javascript
<Route path="/notifications" element={<NotificationsPage />} />
```

### Location
Place it near other user pages like `/profile` and `/progress`.

### Verify
- Route should be inside ProtectedRoute wrapper
- Route should require authentication
- Path should be `/notifications` (lowercase)

---

## 📝 Task 2: Update AppHeader

**File**: `src/components/layout/AppHeader.js`

### Add Import
```javascript
import NotificationBell from './NotificationBell';
```

### Add Component
In the header navigation area (where other header items are), add:
```javascript
<NotificationBell />
```

### Positioning
Place NotificationBell in the navigation bar, typically:
- After logo/title
- Before user profile menu
- Before logout button

Example:
```javascript
<nav className="flex items-center gap-4">
  <NotificationBell />
  <UserMenu />
  <LogoutButton />
</nav>
```

### Verify
- Bell displays correctly
- Bell opens panel on click
- Panel closes on click outside
- Bell shows unread badge
- Navigation to /notifications works

---

## 🔗 File Changes

### `src/routes/AppRoutes.js`
- Add NotificationsPage import
- Add `/notifications` route to protected routes

### `src/components/layout/AppHeader.js`
- Add NotificationBell import
- Add `<NotificationBell />` to header navigation

---

## 🧪 Testing Checklist

- [ ] App loads without errors
- [ ] Header renders NotificationBell
- [ ] Bell icon visible
- [ ] Badge visible when unread notifications exist
- [ ] Clicking bell opens panel
- [ ] Clicking outside panel closes it
- [ ] "View All" link navigates to `/notifications`
- [ ] `/notifications` route loads NotificationsPage
- [ ] Notifications page displays notifications
- [ ] No console errors
- [ ] Mobile layout works

---

## ♿ Accessibility Check

- [ ] Bell is keyboard accessible
- [ ] Tab navigation works
- [ ] ARIA labels present
- [ ] Page navigation works with keyboard

---

## 📊 Integration Points

```
AppHeader
├── Logo
├── Nav Items
│   ├── NotificationBell (NEW)
│   ├── User Menu
│   └── Logout
└── ...

AppRoutes
├── /login
├── /register
├── /profile
├── /notifications (NEW)
├── /workouts
└── ...
```

---

## 🚀 Deployment Notes

After this ticket:
1. ✅ All components built
2. ✅ Routes configured
3. ✅ Header updated
4. → FE-TICKET-008: Full testing
5. → FE-TICKET-009: Deployment

---

## ✅ Definition of Done

- [ ] Routes updated
- [ ] Header updated
- [ ] Components render
- [ ] No errors
- [ ] Keyboard accessible
- [ ] Responsive
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Check existing pattern in AppHeader for positioning
2. Make sure imports use correct paths
3. Test on mobile (NotificationBell should be accessible)
4. Verify ARIA labels are in place

---

**Previous Tickets**: FE-001 through FE-006 ✅  
**Next Ticket**: FE-TICKET-008 (Testing & QA)

