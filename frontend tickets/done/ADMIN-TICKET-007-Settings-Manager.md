# ADMIN-TICKET-007: System Settings Manager

**Status**: Ready to Start (After ADMIN-TICKET-002)  
**Priority**: 🟡 High  
**Estimate**: 1-2 days  
**Dependencies**: ADMIN-TICKET-001, ADMIN-TICKET-002 ✅

---

## 📋 Objective

Create a system settings management page where admins can view and update application-level configuration settings.

---

## 🎯 Acceptance Criteria

- [ ] Page file created: `src/pages/AdminSettingsPage.js`
- [ ] Displays all system settings
- [ ] Grouped settings by category (Email, Users, Notifications, etc.)
- [ ] Different input types (text, number, boolean, select)
- [ ] Update settings with optimistic updates
- [ ] Save/Cancel buttons
- [ ] Confirmation for important changes
- [ ] Validation for setting values
- [ ] Show recently changed settings
- [ ] Audit trail for setting changes
- [ ] Loading states
- [ ] Error handling with rollback
- [ ] Responsive design
- [ ] Accessible

---

## 🎨 Visual Design

```
┌──────────────────────────────────────────────────────┐
│ System Settings                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│ ┌────────────────────────────────────────────────┐ │
│ │ EMAIL SETTINGS                                 │ │
│ │                                                │ │
│ │ SMTP Host:   [smtp.gmail.com        ]         │ │
│ │ SMTP Port:   [587                  ]         │ │
│ │ From Email:  [noreply@example.com   ]         │ │
│ │ Enable TLS:  [✓ Enabled            ]         │ │
│ │                                                │ │
│ └────────────────────────────────────────────────┘ │
│                                                      │
│ ┌────────────────────────────────────────────────┐ │
│ │ USER SETTINGS                                  │ │
│ │                                                │ │
│ │ Max Users:          [Unlimited        ▼]     │ │
│ │ Allow Signups:      [✓ Enabled        ]       │ │
│ │ Require Email Verify: [☐ Disabled      ]      │ │
│ │ Session Timeout:    [30 minutes       ]       │ │
│ │                                                │ │
│ └────────────────────────────────────────────────┘ │
│                                                      │
│ ┌────────────────────────────────────────────────┐ │
│ │ NOTIFICATION SETTINGS                          │ │
│ │                                                │ │
│ │ Check Interval (seconds): [30        ]        │ │
│ │ Max Notifications:        [50        ]        │ │
│ │ Enable Push:              [✓ Enabled ]        │ │
│ │                                                │ │
│ └────────────────────────────────────────────────┘ │
│                                                      │
│ [Cancel] [Save Changes]                           │
│                                                      │
│ ⓘ 2 settings have unsaved changes                 │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 💻 Implementation Details

### Setting Types

```javascript
{
  key: string,              // 'smtp_host', 'max_users', etc.
  value: string | number | boolean | object,
  type: 'string' | 'number' | 'boolean' | 'select' | 'json',
  description: string,      // Description of setting
  category: string,         // 'email', 'users', 'notifications', etc.
  updated_at: string,
  updated_by: string | number,  // Admin ID
  
  // Optional for select type
  options?: {
    label: string,
    value: string | number | boolean,
  }[],
  
  // Optional validation
  validation?: {
    required: boolean,
    min?: number,
    max?: number,
    pattern?: string,
  }
}
```

### Setting Categories

1. **Email Settings**
   - SMTP Host
   - SMTP Port
   - From Email
   - Enable TLS
   - Enable SSL

2. **User Settings**
   - Max Users
   - Allow Signups
   - Require Email Verification
   - Session Timeout
   - Password Min Length

3. **Notification Settings**
   - Check Interval
   - Max Notifications
   - Enable Push
   - Retention Days

4. **System Settings**
   - App Name
   - App Version
   - Feature Flags
   - Maintenance Mode
   - Debug Mode

---

## 💻 Code Structure

```javascript
// src/pages/AdminSettingsPage.js

import React, { useEffect, useState } from 'react';
import useAdminStore from '../store/adminStore';
import PageHeader from '../components/layout/PageHeader';
import SettingsGroup from '../components/admin/SettingsGroup';
import SettingField from '../components/admin/SettingField';
import Loader from '../components/feedback/Loader';
import ErrorAlert from '../components/feedback/ErrorAlert';

export default function AdminSettingsPage() {
  const {
    settings,
    settingsLoading,
    settingsError,
    settingsChanged,
    fetchAdminSettings,
    updateAdminSetting,
    resetSettingsChanges,
    clearAdminError,
  } = useAdminStore();

  const [groupedSettings, setGroupedSettings] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Load settings on mount
  useEffect(() => {
    fetchAdminSettings();
  }, [fetchAdminSettings]);

  // Group settings by category
  useEffect(() => {
    if (settings.length > 0) {
      const grouped = settings.reduce((acc, setting) => {
        const category = setting.category || 'General';
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(setting);
        return acc;
      }, {});
      setGroupedSettings(grouped);
    }
  }, [settings]);

  const handleSettingChange = (key, value) => {
    updateAdminSetting(key, value);
  };

  const handleSaveAll = async () => {
    if (Object.keys(settingsChanged).length === 0) {
      return;
    }

    setIsSaving(true);
    try {
      // Save all changed settings
      for (const [key, value] of Object.entries(settingsChanged)) {
        await updateAdminSetting(key, value);
      }
      resetSettingsChanges();
      alert('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save some settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (Object.keys(settingsChanged).length > 0) {
      if (window.confirm('Discard unsaved changes?')) {
        resetSettingsChanges();
      }
    }
  };

  if (settingsLoading && settings.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="System Settings"
        subtitle="Configure application settings"
      />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {settingsError && (
          <ErrorAlert
            title="Error Loading Settings"
            description={settingsError}
            onRetry={() => fetchAdminSettings()}
          />
        )}

        {/* Settings Groups */}
        <div className="space-y-8">
          {Object.entries(groupedSettings).map(([category, categorySettings]) => (
            <SettingsGroup
              key={category}
              category={category}
              settings={categorySettings}
              onChange={handleSettingChange}
              changedSettings={settingsChanged}
            />
          ))}
        </div>

        {/* Save/Cancel Buttons */}
        <div className="flex gap-4 mt-8 pt-8 border-t">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAll}
            className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            disabled={
              isSaving ||
              Object.keys(settingsChanged).length === 0
            }
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Unsaved Changes Alert */}
        {Object.keys(settingsChanged).length > 0 && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            ⓘ {Object.keys(settingsChanged).length} setting{Object.keys(settingsChanged).length !== 1 ? 's' : ''} have unsaved changes
          </div>
        )}
      </div>
    </div>
  );
}
```

### Child Components

#### SettingsGroup
```javascript
// src/components/admin/SettingsGroup.js

export default function SettingsGroup({ category, settings, onChange, changedSettings }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-900 uppercase">
        {category}
      </h2>
      <div className="space-y-4">
        {settings.map(setting => (
          <SettingField
            key={setting.key}
            setting={setting}
            onChange={(value) => onChange(setting.key, value)}
            isChanged={setting.key in changedSettings}
          />
        ))}
      </div>
    </div>
  );
}
```

#### SettingField
```javascript
// src/components/admin/SettingField.js

export default function SettingField({ setting, onChange, isChanged }) {
  const renderInput = () => {
    switch (setting.type) {
      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={setting.value === true || setting.value === 'true'}
            onChange={(e) => onChange(e.target.checked)}
            className="rounded"
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={setting.value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg"
          />
        );
      case 'select':
        return (
          <select
            value={setting.value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          >
            {setting.options?.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            value={setting.value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />
        );
    }
  };

  return (
    <div className={`flex items-center justify-between ${isChanged ? 'bg-blue-50 p-2 rounded' : ''}`}>
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700">
          {setting.key}
          {isChanged && <span className="ml-2 text-blue-600">●</span>}
        </label>
        <p className="text-xs text-gray-500 mt-1">{setting.description}</p>
      </div>
      <div className="w-64">
        {renderInput()}
      </div>
    </div>
  );
}
```

---

## 🧪 Testing Requirements

- [ ] Page renders without errors
- [ ] Settings load correctly
- [ ] Settings grouped by category
- [ ] Change detection works
- [ ] Save functionality works
- [ ] Cancel reverts changes
- [ ] Input validation works
- [ ] Confirmation for important changes
- [ ] Error handling works
- [ ] Loading state shows
- [ ] Unsaved changes indicator works
- [ ] Responsive design works
- [ ] No console errors
- [ ] Accessible

---

## ♿ Accessibility

- [ ] Form structure semantic
- [ ] Labels associated with inputs
- [ ] Focus indicators visible
- [ ] Error messages clear
- [ ] Keyboard navigation works

---

## 📱 Responsive Design

- [ ] Mobile: Stacked form
- [ ] Tablet: Single column
- [ ] Desktop: Multi-column layout
- [ ] Inputs responsive

---

## 🔗 Dependencies

- `useAdminStore` (ADMIN-TICKET-002)

---

## ✅ Definition of Done

- [ ] Page renders correctly
- [ ] All features working
- [ ] Settings save properly
- [ ] Validation working
- [ ] Fully responsive
- [ ] Accessible
- [ ] Unit tests passing
- [ ] Code review approved
- [ ] Merged to main branch

---

## 💡 Tips

1. Use optimistic updates for better UX
2. Show changed settings with visual indicator
3. Require confirmation for critical settings
4. Validate values before saving
5. Group related settings together

---

**Previous Ticket**: ADMIN-TICKET-002 ✅  
**Next Ticket**: ADMIN-TICKET-008 (Broadcast Notifications)

