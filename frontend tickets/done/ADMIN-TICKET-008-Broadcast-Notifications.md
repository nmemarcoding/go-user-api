# ADMIN-TICKET-008: Broadcast Notifications Feature

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🔴 Critical  
**Estimate**: 2 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create a broadcast notification feature that allows admins to create and send notifications to specific users or broadcast to all users.

---

## 🎯 Acceptance Criteria

- [ ] Page/Modal file created: `src/pages/AdminBroadcastPage.js` or modal component
- [ ] Form to create notification
- [ ] Select target users (specific users or all users)
- [ ] Choose notification type (announcement, alert, maintenance, etc.)
- [ ] Write notification title and body
- [ ] Set priority level (low, medium, high)
- [ ] Optional: Schedule for future delivery
- [ ] Preview notification before sending
- [ ] Confirmation dialog before broadcasting
- [ ] Loading state while sending
- [ ] Success/error messages
- [ ] Sent notifications history
- [ ] Cancel/reset form
- [ ] Responsive design
- [ ] Accessible

---

## 🎨 Visual Design

```
┌──────────────────────────────────────────────────┐
│ Broadcast Notification                          │
├──────────────────────────────────────────────────┤
│                                                  │
│ STEP 1: SELECT RECIPIENTS                       │
│                                                  │
│ ◉ Send to all users                             │
│ ○ Send to specific users                        │
│                                                  │
│ [If specific: User Selection Field]             │
│                                                  │
│ ──────────────────────────────────────────────  │
│                                                  │
│ STEP 2: COMPOSE MESSAGE                         │
│                                                  │
│ Type:      [Announcement        ▼]             │
│ Priority:  [High               ▼]              │
│ Title:     [Important Update        ]          │
│ Body:                                           │
│ ┌──────────────────────────────────────────┐   │
│ │ Please update your app to the latest     │   │
│ │ version for new features and improvements│   │
│ │                                          │   │
│ └──────────────────────────────────────────┘   │
│                                                  │
│ Schedule: ○ Send now  ◉ Schedule for later      │
│ Send at:   [March 25, 2024 at 10:00 AM ▼]     │
│                                                  │
│ ──────────────────────────────────────────────  │
│                                                  │
│ PREVIEW:                                        │
│ ┌──────────────────────────────────────────┐   │
│ │ 📢 Important Update                      │   │
│ │ Please update your app to the latest...  │   │
│ └──────────────────────────────────────────┘   │
│                                                  │
│ [Cancel] [Preview] [Send]                       │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## 💻 Implementation Details

### Form Data Structure
```javascript
{
  targetUsers: 'all' | number[],  // 'all' for broadcast or array of user IDs
  type: 'announcement' | 'alert' | 'maintenance' | 'update',
  title: string,
  body: string,
  priority: 'low' | 'medium' | 'high',
  scheduledFor: string | null,    // ISO datetime (null = send now)
}
```

### Notification Types
- `announcement` - General announcements (emoji: 📢)
- `alert` - Urgent alerts (emoji: ⚠️)
- `maintenance` - Maintenance notices (emoji: 🔧)
- `update` - App updates (emoji: ⬆️)
- `news` - News and updates (emoji: 📰)

### Priority Levels
- `low` - Gray color
- `medium` - Yellow/Orange color
- `high` - Red color

---

## 💻 Code Structure

```javascript
// src/pages/AdminBroadcastPage.js

import React, { useState } from 'react';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import BroadcastForm from '../components/admin/BroadcastForm';
import BroadcastPreview from '../components/admin/BroadcastPreview';
import BroadcastHistory from '../components/admin/BroadcastHistory';
import Loader from '../components/feedback/Loader';

export default function AdminBroadcastPage() {
  const {
    broadcastNotification,
    broadcastLoading,
    broadcastError,
    createAdminNotification,
    resetBroadcastForm,
  } = useAdminStore();

  const [formData, setFormData] = useState({
    targetUsers: 'all',
    type: 'announcement',
    title: '',
    body: '',
    priority: 'medium',
    scheduledFor: null,
  });

  const [showPreview, setShowPreview] = useState(false);
  const [sentNotifications, setSentNotifications] = useState([]);

  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSend = async () => {
    if (!formData.title.trim() || !formData.body.trim()) {
      alert('Title and body are required');
      return;
    }

    if (formData.targetUsers !== 'all' && formData.targetUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }

    const confirmation = window.confirm(
      `Send this notification to ${
        formData.targetUsers === 'all'
          ? 'all users'
          : `${formData.targetUsers.length} user(s)`
      }?`
    );

    if (!confirmation) return;

    try {
      await createAdminNotification(formData);
      
      // Add to history
      setSentNotifications(prev => [{
        ...broadcastNotification,
        sentAt: new Date().toISOString(),
      }, ...prev]);

      // Reset form
      setFormData({
        targetUsers: 'all',
        type: 'announcement',
        title: '',
        body: '',
        priority: 'medium',
        scheduledFor: null,
      });
      setShowPreview(false);

      alert('Notification sent successfully!');
    } catch (error) {
      alert('Failed to send notification: ' + error.message);
    }
  };

  const handleReset = () => {
    if (
      formData.title.trim() ||
      formData.body.trim() ||
      window.confirm('Reset form?')
    ) {
      setFormData({
        targetUsers: 'all',
        type: 'announcement',
        title: '',
        body: '',
        priority: 'medium',
        scheduledFor: null,
      });
      setShowPreview(false);
      resetBroadcastForm();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Broadcast Notification"
        subtitle="Send notifications to users"
      />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Form Section */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <BroadcastForm
            formData={formData}
            onChange={handleFormChange}
            loading={broadcastLoading}
            onSend={handleSend}
            onReset={handleReset}
            onPreview={() => setShowPreview(!showPreview)}
          />

          {/* Preview */}
          {showPreview && (
            <div className="mt-8 pt-8 border-t">
              <h3 className="text-lg font-semibold mb-4">Preview</h3>
              <BroadcastPreview notification={formData} />
            </div>
          )}
        </div>

        {/* History Section */}
        {sentNotifications.length > 0 && (
          <div className="bg-white rounded-lg shadow p-8">
            <h3 className="text-lg font-semibold mb-4">Recent Broadcasts</h3>
            <BroadcastHistory notifications={sentNotifications} />
          </div>
        )}
      </div>
    </div>
  );
}
```

### Child Components

#### BroadcastForm
```javascript
// src/components/admin/BroadcastForm.js

export default function BroadcastForm({
  formData,
  onChange,
  loading,
  onSend,
  onReset,
  onPreview,
}) {
  const notificationTypes = [
    { value: 'announcement', label: '📢 Announcement' },
    { value: 'alert', label: '⚠️ Alert' },
    { value: 'maintenance', label: '🔧 Maintenance' },
    { value: 'update', label: '⬆️ Update' },
    { value: 'news', label: '📰 News' },
  ];

  const priorities = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  return (
    <div className="space-y-6">
      {/* Recipients */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Recipients
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="recipients"
              value="all"
              checked={formData.targetUsers === 'all'}
              onChange={(e) => onChange('targetUsers', 'all')}
              className="rounded"
            />
            <span className="ml-2">Send to all users</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="recipients"
              value="specific"
              checked={formData.targetUsers !== 'all'}
              onChange={(e) => onChange('targetUsers', [])}
              className="rounded"
            />
            <span className="ml-2">Send to specific users</span>
          </label>
        </div>

        {formData.targetUsers !== 'all' && (
          <div className="mt-3">
            {/* User multi-select component */}
            <select
              multiple
              value={formData.targetUsers}
              onChange={(e) =>
                onChange('targetUsers', Array.from(e.target.selectedOptions, o => Number(o.value)))
              }
              className="w-full px-3 py-2 border rounded-lg"
            >
              {/* Option items */}
            </select>
          </div>
        )}
      </div>

      {/* Type & Priority */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => onChange('type', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          >
            {notificationTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <select
            value={formData.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          >
            {priorities.map(p => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="Notification title"
          className="w-full px-3 py-2 border rounded-lg"
          maxLength={100}
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.title.length}/100
        </p>
      </div>

      {/* Body */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Message *
        </label>
        <textarea
          value={formData.body}
          onChange={(e) => onChange('body', e.target.value)}
          placeholder="Notification message"
          rows={5}
          className="w-full px-3 py-2 border rounded-lg"
          maxLength={500}
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.body.length}/500
        </p>
      </div>

      {/* Schedule */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Schedule
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              checked={!formData.scheduledFor}
              onChange={() => onChange('scheduledFor', null)}
              className="rounded"
            />
            <span className="ml-2">Send now</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              checked={!!formData.scheduledFor}
              onChange={() => onChange('scheduledFor', new Date().toISOString())}
              className="rounded"
            />
            <span className="ml-2">Schedule for later</span>
          </label>
        </div>

        {formData.scheduledFor && (
          <input
            type="datetime-local"
            value={formData.scheduledFor?.slice(0, 16)}
            onChange={(e) =>
              onChange('scheduledFor', new Date(e.target.value).toISOString())
            }
            className="w-full px-3 py-2 border rounded-lg mt-2"
          />
        )}
      </div>

      {/* Buttons */}
      <div className="flex gap-4 pt-4 border-t">
        <button
          onClick={onReset}
          className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
          disabled={loading}
        >
          Reset
        </button>
        <button
          onClick={onPreview}
          className="px-4 py-2 text-gray-700 border rounded-lg hover:bg-gray-50"
          disabled={loading}
        >
          Preview
        </button>
        <button
          onClick={onSend}
          className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 ml-auto"
          disabled={loading}
        >
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
```

#### BroadcastPreview
```javascript
// src/components/admin/BroadcastPreview.js

export default function BroadcastPreview({ notification }) {
  const getIcon = (type) => {
    const icons = {
      announcement: '📢',
      alert: '⚠️',
      maintenance: '🔧',
      update: '⬆️',
      news: '📰',
    };
    return icons[type] || '📢';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'text-gray-500',
      medium: 'text-yellow-500',
      high: 'text-red-500',
    };
    return colors[priority] || 'text-gray-500';
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <p className="text-sm text-gray-600 mb-3">
        This is how the notification will appear to users:
      </p>
      <div className="bg-white border rounded-lg p-4">
        <div className="flex gap-3">
          <span className="text-2xl">{getIcon(notification.type)}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900">
                {notification.title || '(No title)'}
              </h4>
              <span className={`text-xs font-medium ${getPriorityColor(notification.priority)}`}>
                {notification.priority.toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {notification.body || '(No message)'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Form renders without errors
- [ ] Form fields work correctly
- [ ] Recipients selection works
- [ ] Type selection works
- [ ] Title/body input works
- [ ] Preview shows correctly
- [ ] Validation works (required fields)
- [ ] Character count displays
- [ ] Schedule option works
- [ ] Send confirmation dialog works
- [ ] Notification sends successfully
- [ ] Success message shows
- [ ] History displays sent notifications
- [ ] Reset form works
- [ ] Loading state shows while sending
- [ ] Error handling works
- [ ] Responsive design works
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Form structure semantic
- [ ] Labels associated with inputs
- [ ] Focus indicators visible
- [ ] Radio/checkboxes accessible
- [ ] Error messages clear
- [ ] Modal keyboard accessible

---

## 📱 Responsive Design

- [ ] Mobile: Full width form
- [ ] Tablet: Optimized layout
- [ ] Desktop: Multi-column grid
- [ ] Inputs responsive

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)
- `date-fns` (for date formatting)

---

## ✅ Definition of Done

- [ ] Page/Modal renders correctly
- [ ] All features working
- [ ] Form validation working
- [ ] Notifications send successfully
- [ ] History displays correctly
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Show confirmation before sending to all users
2. Include character counters for title/body
3. Show preview before sending
4. Support scheduled notifications
5. Keep broadcast history for audit
6. Allow draft notifications

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-009 (Routes & Navigation)

