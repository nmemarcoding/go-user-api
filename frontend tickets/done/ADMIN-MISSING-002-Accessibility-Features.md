# ADMIN-MISSING-002: Add Accessibility Features (WCAG AA)

**Status**: Ready to Start  
**Priority**: 🔴 Critical  
**Estimate**: 2-3 days  
**Dependencies**: ADMIN-TICKET-003 through ADMIN-TICKET-008 implementation complete

---

## 📋 Objective

Add comprehensive accessibility features to all admin pages to meet WCAG AA standards. Include ARIA labels, keyboard navigation, focus management, and screen reader support.

---

## 🎯 Acceptance Criteria

- [ ] All interactive elements have ARIA labels
- [ ] Tab navigation works throughout admin section
- [ ] Escape key closes modals
- [ ] Enter key activates buttons
- [ ] Focus indicators visible on all elements
- [ ] Color not used as only indicator
- [ ] Contrast ratio meets WCAG AA (4.5:1 for text)
- [ ] Form labels properly associated
- [ ] Table has semantic structure
- [ ] Modals have focus management
- [ ] Screen reader tested
- [ ] axe DevTools audit passes
- [ ] Lighthouse accessibility score >90

---

## 📊 Accessibility Issues Found

### AdminDashboard.js
- ❌ Charts have no text alternatives
- ❌ Metric cards missing ARIA labels
- ❌ No semantic heading structure
- ❌ Table data not semantic

### AdminUsersPage.js
- ❌ Table missing `role="table"` and cell scope
- ❌ Checkboxes not labeled properly
- ❌ Filter buttons missing ARIA labels
- ❌ Sort indicators not announced
- ❌ Pagination controls not semantic

### AdminUserDetailPage.js
- ❌ Form labels not associated with inputs
- ❌ Modal focus not managed
- ❌ Delete button missing confirmation announcement
- ❌ Status change not announced to screen readers

### AdminAuditLogsPage.js
- ❌ Expandable rows missing `aria-expanded`
- ❌ Export button needs description
- ❌ Logs table not semantic
- ❌ Filter dropdowns missing labels

### AdminSettingsPage.js
- ⚠️ Better than others but needs:
  - ❌ Group labels for setting categories
  - ❌ Status badges need `aria-live`
  - ❌ Save/Cancel buttons need confirmation

### AdminBroadcastPage.js
- ❌ Form validation errors not announced
- ❌ Character counter not linked to input
- ❌ Preview section needs `aria-live`
- ❌ Send confirmation needs focus trap

### AdminSidebar.js
- ❌ Navigation needs `role="navigation"`
- ❌ Active item not announced
- ❌ Mobile menu needs focus management

---

## 🔧 Implementation Guide

### 1. Add ARIA Labels to Buttons

**Before:**
```javascript
<button onClick={handleClick}>Save</button>
```

**After:**
```javascript
<button 
  onClick={handleClick}
  aria-label="Save changes to settings"
>
  Save
</button>
```

### 2. Add ARIA Labels to Icon Buttons

**Before:**
```javascript
<button onClick={handleDelete}>
  <DeleteIcon />
</button>
```

**After:**
```javascript
<button 
  onClick={handleDelete}
  aria-label="Delete notification"
  title="Delete notification"
>
  <DeleteIcon />
</button>
```

### 3. Add ARIA Roles to Custom Components

**Before:**
```javascript
<div className="flex gap-4">
  {users.map(user => <div key={user.id}>{user.name}</div>)}
</div>
```

**After:**
```javascript
<table role="table">
  <thead>
    <tr role="row">
      <th role="columnheader" scope="col">Name</th>
      <th role="columnheader" scope="col">Email</th>
    </tr>
  </thead>
  <tbody>
    {users.map(user => (
      <tr key={user.id} role="row">
        <td role="cell">{user.name}</td>
        <td role="cell">{user.email}</td>
      </tr>
    ))}
  </tbody>
</table>
```

### 4. Add aria-expanded to Expandable Rows

**Before:**
```javascript
<button onClick={() => setExpanded(!expanded)}>
  Details
</button>
```

**After:**
```javascript
<button 
  onClick={() => setExpanded(!expanded)}
  aria-expanded={expanded}
  aria-controls={`details-${id}`}
>
  {expanded ? '▼' : '▶'} Details
</button>
<div id={`details-${id}`} hidden={!expanded}>
  {/* Details content */}
</div>
```

### 5. Add aria-live for Dynamic Content

**Before:**
```javascript
<div>{unsavedCount} unsaved changes</div>
```

**After:**
```javascript
<div aria-live="polite" aria-atomic="true">
  {unsavedCount} unsaved change{unsavedCount !== 1 ? 's' : ''}
</div>
```

### 6. Associate Form Labels

**Before:**
```javascript
<label>Email:</label>
<input type="email" />
```

**After:**
```javascript
<label htmlFor="email-input">Email:</label>
<input id="email-input" type="email" />
```

### 7. Add Focus Management to Modals

**Before:**
```javascript
function Modal({ children, onClose }) {
  return <div>{children}</div>;
}
```

**After:**
```javascript
function Modal({ children, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    modalRef.current?.focus();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {children}
    </div>
  );
}
```

### 8. Add Skip Navigation Link

Add at the top of AdminLayout:

```javascript
<a 
  href="#main-content"
  className="sr-only focus:not-sr-only"
>
  Skip to main content
</a>

<main id="main-content">
  {/* Admin content */}
</main>
```

CSS for sr-only:
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.focus\:not-sr-only:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}
```

---

## 📝 Pages - Accessibility Fixes

### AdminDashboard.js

**Changes needed:**
1. Add ARIA labels to metric cards
2. Add `aria-label` to charts (describe data)
3. Add `role="region"` to dashboard sections
4. Fix heading hierarchy (use `<h1>`, `<h2>`)
5. Add table semantic structure
6. Add `aria-live="polite"` to refresh indicator

**Example fixes:**
```javascript
<section aria-label="Key Metrics">
  <h2>Dashboard Metrics</h2>
  <div className="grid" role="region" aria-label="Key metrics cards">
    <AdminStatCard 
      title="Total Users" 
      value={1240}
      aria-label="Total users: 1240"
    />
  </div>
</section>

<figure role="img" aria-label="User growth chart showing 30% increase over last month">
  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={chartData}>
      {/* Chart */}
    </LineChart>
  </ResponsiveContainer>
</figure>
```

### AdminUsersPage.js

**Changes needed:**
1. Fix table structure with proper roles and scope
2. Add ARIA labels to filter controls
3. Add `aria-label` to sort indicators
4. Add `aria-label` to batch action buttons
5. Fix pagination with semantic nav
6. Add `aria-selected` to active filters

**Example fixes:**
```javascript
<table role="table">
  <caption>Users table with sortable columns</caption>
  <thead>
    <tr>
      <th scope="col" role="columnheader">Name</th>
      <th scope="col" role="columnheader">
        Email
        {sortBy === 'email' && (
          <span aria-label={`sorted ${sortOrder}`}>
            {sortOrder === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </th>
    </tr>
  </thead>
  <tbody>
    {users.map(user => (
      <tr key={user.id}>
        <td role="cell">{user.name}</td>
        <td role="cell">{user.email}</td>
      </tr>
    ))}
  </tbody>
</table>

<nav aria-label="Users pagination">
  <button aria-label="Previous page">Prev</button>
  <span aria-live="polite">
    Page {currentPage} of {totalPages}
  </span>
  <button aria-label="Next page">Next</button>
</nav>
```

### AdminSettingsPage.js

**Changes needed:**
1. Add `fieldset` for grouped settings
2. Add `aria-live` to unsaved changes counter
3. Add `aria-label` to Save/Cancel buttons
4. Add status change announcement

**Example fixes:**
```javascript
<fieldset>
  <legend>Email Settings</legend>
  <div className="grid gap-5">
    {emailSettings.map(setting => (
      <div key={setting.key}>
        <label htmlFor={`setting-${setting.key}`}>
          {setting.label}
        </label>
        <SettingField
          id={`setting-${setting.key}`}
          setting={setting}
          value={draftValues[setting.key]}
          onChange={(value) => setDraftValues(prev => ({
            ...prev,
            [setting.key]: value,
          }))}
        />
      </div>
    ))}
  </div>
</fieldset>

<div aria-live="polite" aria-atomic="true">
  {changedEntries.length} setting{changedEntries.length !== 1 ? 's' : ''} 
  have unsaved changes
</div>
```

### AdminBroadcastPage.js

**Changes needed:**
1. Add form validation error announcements
2. Link character counter to textarea
3. Add `aria-live` to preview
4. Add focus management for send confirmation
5. Add `aria-label` to type/priority selects

**Example fixes:**
```javascript
<textarea
  id="notification-body"
  aria-label="Notification message body"
  aria-describedby="body-counter"
  maxLength={500}
/>
<div id="body-counter" aria-live="polite">
  {formData.body.length}/500 characters
</div>

<div
  role="region"
  aria-label="Notification preview"
  aria-live="polite"
  aria-atomic="true"
>
  {/* Preview content */}
</div>
```

### AdminAuditLogsPage.js

**Changes needed:**
1. Fix table semantic structure
2. Add `aria-expanded` to expand buttons
3. Add `aria-label` to filter buttons
4. Add `aria-label` to export button
5. Add status badges role

**Example fixes:**
```javascript
<button
  onClick={() => setExpanded(expanded === log.id ? null : log.id)}
  aria-expanded={expanded === log.id}
  aria-controls={`log-details-${log.id}`}
  aria-label={`${expanded === log.id ? 'Hide' : 'Show'} details for log ${log.id}`}
>
  {expanded === log.id ? '▼' : '▶'} Details
</button>

<div id={`log-details-${log.id}`} hidden={expanded !== log.id}>
  {/* Expandable details */}
</div>

<button
  onClick={exportCsv}
  aria-label="Download audit logs as CSV file"
>
  Export CSV
</button>
```

---

## 🧪 Testing Accessibility

### Manual Testing Checklist
- [ ] Tab through entire admin section (keyboard only)
- [ ] Escape key closes all modals
- [ ] Enter key activates buttons
- [ ] All button purpose clear from text + context
- [ ] Focus indicator visible on all interactive elements
- [ ] All form inputs have associated labels
- [ ] Color not sole indicator of status
- [ ] Text contrast ratio 4.5:1 (normal text) or 3:1 (large text)
- [ ] Links distinguishable from surrounding text

### Automated Testing
- [ ] Run axe DevTools browser extension
- [ ] Run Lighthouse accessibility audit
- [ ] Run React Testing Library a11y checks
- [ ] WCAG 2.1 Level AA conformance

### Screen Reader Testing
- [ ] Test with NVDA (Windows) or JAWS
- [ ] Test with VoiceOver (Mac/iOS)
- [ ] Test all forms are properly labeled
- [ ] Test modals announce correctly
- [ ] Test dynamic content updates announced

---

## 🔗 Accessibility Resources

**WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/  
**ARIA Authoring Practices**: https://www.w3.org/WAI/ARIA/apg/  
**WebAIM**: https://webaim.org/  
**axe DevTools**: https://www.deque.com/axe/devtools/

---

## ✅ Definition of Done

- [ ] All pages pass axe DevTools audit
- [ ] Lighthouse accessibility score >90
- [ ] Tab navigation works throughout
- [ ] All form labels associated
- [ ] All buttons have clear labels
- [ ] Focus indicators visible
- [ ] Modals have focus management
- [ ] Screen reader tested
- [ ] WCAG AA compliant
- [ ] Code reviewed
- [ ] Merged to main

---

## 💡 Tips

1. Use semantic HTML (`<button>`, `<a>`, `<table>`) when possible
2. Test with actual assistive tech, not just automated tools
3. Color should never be the only way to convey information
4. Keep focus management in mind for modals
5. Use `aria-live` sparingly and wisely
6. Test keyboard navigation extensively
7. Provide text alternatives for charts/images

---

**Previous Ticket**: ADMIN-MISSING-001 ✅  
**Next Ticket**: ADMIN-MISSING-003 (Component Tests)

