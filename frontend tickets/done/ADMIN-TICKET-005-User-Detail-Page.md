# ADMIN-TICKET-005: User Detail Page

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🟡 High  
**Estimate**: 2 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create a detailed user profile view where admins can see comprehensive user information, statistics, activity history, and manage user account.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/AdminUserDetailPage.js`
- [ ] Displays user profile information
- [ ] Shows user statistics (workouts, exercises, etc.)
- [ ] User status badge with change capability
- [ ] Recent activity section
- [ ] Recent notifications received
- [ ] Account actions (suspend, deactivate, reset password)
- [ ] Edit user information form
- [ ] Back button to users list
- [ ] Loading states
- [ ] Error handling
- [ ] Responsive design
- [ ] Accessible

---

## 🎨 Visual Design

```
┌──────────────────────────────────────────────────────┐
│ [← Back] User Detail                                 │
├──────────────────────────────────────────────────────┤
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Profile                                         │ │
│ │ [Avatar]  Name: John Doe                       │ │
│ │           Email: john@example.com              │ │
│ │           Status: ✓ Active [Change ▼]         │ │
│ │           Joined: March 15, 2024               │ │
│ │           Last Login: 2 hours ago              │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Statistics                                      │ │
│ │ • Total Workouts: 24                           │ │
│ │ • Total Exercises: 156                         │ │
│ │ • Total Duration: 1,240 minutes                │ │
│ │ • Current Weight: 180 lbs                      │ │
│ │ • Goal Weight: 165 lbs                         │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Recent Workouts                                 │ │
│ │ • Chest Day - Mar 24, 2024 - 45 mins          │ │
│ │ • Leg Day - Mar 23, 2024 - 60 mins            │ │
│ │ • Back Day - Mar 22, 2024 - 50 mins           │ │
│ │ [View All Workouts →]                          │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Recent Notifications                            │ │
│ │ • Workout Completed - Mar 24, 2024            │ │
│ │ • Personal Record - Mar 23, 2024              │ │
│ │ [View All Notifications →]                     │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Account Actions                                 │ │
│ │ [Edit Profile] [Change Status] [Reset Password]│ │
│ │ [Send Notification] [Deactivate]               │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 💻 Implementation Details

### Page Structure

#### 1. **Profile Card**
- User avatar/placeholder
- Name and email
- Account status with dropdown to change
- Join date
- Last login date/time

#### 2. **Statistics Section**
- Total workouts count
- Total exercises count
- Total training duration (minutes)
- Current weight
- Goal weight
- Progress percentage

#### 3. **Recent Workouts**
- List of last 3-5 workouts
- Workout name, date, duration
- Link to view all workouts

#### 4. **Recent Notifications**
- List of last 3-5 notifications received
- Type, title, date
- Link to view all notifications

#### 5. **Account Actions**
- Edit Profile button (opens form modal)
- Change Status dropdown
- Reset Password button
- Send Notification button (opens broadcast form)
- Deactivate Account button (confirmation dialog)

---

## 💻 Code Structure

```javascript
// src/pages/AdminUserDetailPage.js

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import UserProfileCard from '../components/admin/UserProfileCard';
import UserStatisticsCard from '../components/admin/UserStatisticsCard';
import RecentActivitySection from '../components/admin/RecentActivitySection';
import UserActionsBar from '../components/admin/UserActionsBar';
import StatusChangeModal from '../components/admin/StatusChangeModal';
import EditProfileModal from '../components/admin/EditProfileModal';
import SendNotificationModal from '../components/admin/SendNotificationModal';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';

export default function AdminUserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const {
    selectedUser,
    usersLoading,
    usersError,
    fetchAdminUserDetail,
    updateUserStatus,
    clearUsersError,
  } = useAdminStore();

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);

  useEffect(() => {
    fetchAdminUserDetail(parseInt(userId));
  }, [userId, fetchAdminUserDetail]);

  const handleStatusChange = async (newStatus, reason) => {
    try {
      await updateUserStatus(parseInt(userId), newStatus, reason);
      setShowStatusModal(false);
      setSelectedStatus(null);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDeactivate = async () => {
    if (window.confirm('Are you sure you want to deactivate this account? This action can be reversed.')) {
      await handleStatusChange('inactive', 'Admin deactivated account');
    }
  };

  if (usersLoading && !selectedUser) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <ErrorAlert
          title="User Not Found"
          description="The user you're looking for doesn't exist."
          onRetry={() => navigate('/admin/users')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold">{selectedUser.name}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {usersError && (
          <ErrorAlert
            title="Error"
            description={usersError}
            onRetry={() => fetchAdminUserDetail(parseInt(userId))}
          />
        )}

        {/* Profile Card */}
        <UserProfileCard
          user={selectedUser}
          onStatusChange={() => setShowStatusModal(true)}
        />

        {/* Statistics */}
        <UserStatisticsCard user={selectedUser} />

        {/* Recent Activity */}
        <RecentActivitySection
          workouts={selectedUser.recent_workouts || []}
          notifications={selectedUser.recent_notifications || []}
        />

        {/* Actions */}
        <UserActionsBar
          onEdit={() => setShowEditModal(true)}
          onChangeStatus={() => setShowStatusModal(true)}
          onSendNotification={() => setShowNotificationModal(true)}
          onDeactivate={handleDeactivate}
        />
      </div>

      {/* Modals */}
      {showStatusModal && (
        <StatusChangeModal
          currentStatus={selectedUser.status}
          onStatusChange={handleStatusChange}
          onClose={() => setShowStatusModal(false)}
        />
      )}

      {showEditModal && (
        <EditProfileModal
          user={selectedUser}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {showNotificationModal && (
        <SendNotificationModal
          userId={selectedUser.id}
          onClose={() => setShowNotificationModal(false)}
        />
      )}
    </div>
  );
}
```

### Child Components

#### UserProfileCard
- Display user avatar, name, email
- Show status with badge color
- Display join date and last login

#### UserStatisticsCard
- Show 5 key statistics
- Display in card format
- Show progress toward goals

#### RecentActivitySection
- Show recent workouts
- Show recent notifications
- Links to view all

#### UserActionsBar
- Action buttons at bottom
- Edit, Status change, Send notification, Deactivate

---

## 🧪 Testing Requirements

- [ ] Page renders with user data
- [ ] User details display correctly
- [ ] Statistics calculate properly
- [ ] Recent activity shows
- [ ] Status change modal works
- [ ] Edit profile modal works
- [ ] Send notification modal works
- [ ] Deactivate confirmation works
- [ ] Back button navigates correctly
- [ ] Loading state shows
- [ ] Error state shows with retry
- [ ] Responsive design works
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Page structure semantic
- [ ] Buttons have proper labels
- [ ] Focus indicators visible
- [ ] Modals keyboard accessible
- [ ] Form labels associated

---

## 📱 Responsive Design

- [ ] Mobile: Stacked sections
- [ ] Tablet: 2-column layout
- [ ] Desktop: Optimized layout
- [ ] Action buttons responsive

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)
- `date-fns` (for date formatting)
- `react-router-dom` (for navigation)

---

## ✅ Definition of Done

- [ ] Page renders correctly
- [ ] All features working
- [ ] Modals functional
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Lazy load recent activity
2. Use modals for complex actions
3. Implement optimistic updates
4. Show confirmation dialogs for destructive actions
5. Keep page responsive with proper spacing

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-006 (Audit Logs)

