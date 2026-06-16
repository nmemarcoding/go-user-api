# ADMIN-MISSING-003: Add Component Unit Tests

**Status**: Ready to Start  
**Priority**: 🟡 High  
**Estimate**: 1-2 days  
**Dependencies**: ADMIN-TICKET-009 implementation complete

---

## 📋 Objective

Create comprehensive unit tests for all admin components to reach 80%+ code coverage.

---

## 🎯 Acceptance Criteria

- [ ] AdminStatCard.test.js created and passing
- [ ] AdminStatusBadge.test.js created and passing  
- [ ] AdminTable.test.js created and passing
- [ ] AdminSidebar.test.js created and passing
- [ ] AdminBreadcrumbs.test.js created and passing
- [ ] 80%+ coverage on all components
- [ ] Props testing complete
- [ ] Event handlers tested
- [ ] State changes tested
- [ ] All tests passing

---

## 📝 Component Test Files Needed

### 1. AdminStatCard.test.js

**Component**: `src/components/admin/AdminStatCard.js`

**Tests required**:
- [ ] Renders with required props (title, value)
- [ ] Renders optional subtitle
- [ ] Renders optional icon
- [ ] Renders optional trend indicator
- [ ] Applies correct styling based on props
- [ ] Click handler works if provided
- [ ] Handles null/undefined values gracefully

### 2. AdminStatusBadge.test.js

**Component**: `src/components/admin/AdminStatusBadge.js`

**Tests required**:
- [ ] Renders with different status values
- [ ] Applies correct color classes for each status
- [ ] Renders with custom children
- [ ] Has correct aria-label
- [ ] Handles unknown status gracefully

### 3. AdminTable.test.js

**Component**: `src/components/admin/AdminTable.js`

**Tests required**:
- [ ] Renders table with rows and columns
- [ ] Renders header row correctly
- [ ] Renders data rows correctly
- [ ] Handles empty data
- [ ] Handles large datasets
- [ ] Column headers render with correct scope
- [ ] Clickable rows trigger onClick
- [ ] Sortable columns work
- [ ] Shows loading state

### 4. AdminSidebar.test.js

**Component**: `src/components/admin/AdminSidebar.js`

**Tests required**:
- [ ] Renders navigation items
- [ ] Active item highlighted correctly
- [ ] Link navigation works
- [ ] Mobile menu opens/closes
- [ ] Mobile menu closes on link click
- [ ] Logout button works
- [ ] Mobile overlay clickable to close
- [ ] Responsive behavior correct

### 5. AdminBreadcrumbs.test.js

**Component**: `src/components/admin/AdminBreadcrumbs.js`

**Tests required**:
- [ ] Generates breadcrumbs from route
- [ ] First item is Dashboard
- [ ] All path segments rendered
- [ ] Links navigate correctly
- [ ] Separators display between items
- [ ] Current page is last item
- [ ] Handles long paths

---

## 💻 Test File Template

```javascript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminStatCard from '../AdminStatCard';

describe('AdminStatCard', () => {
  it('renders with required props', () => {
    render(
      <AdminStatCard 
        title="Total Users"
        value={1240}
      />
    );
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('1240')).toBeInTheDocument();
  });

  it('renders optional subtitle', () => {
    render(
      <AdminStatCard 
        title="Active Users"
        value={982}
        subtitle="79%"
      />
    );
    
    expect(screen.getByText('79%')).toBeInTheDocument();
  });

  it('renders optional trend indicator', () => {
    const { container } = render(
      <AdminStatCard 
        title="Growth"
        value={42}
        trend={2.5}
      />
    );
    
    // Should show trend indicator
    expect(container.querySelector('[data-testid="trend"]')).toBeInTheDocument();
  });

  it('handles click if onClick provided', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    
    render(
      <AdminStatCard 
        title="Clickable Card"
        value={100}
        onClick={handleClick}
      />
    );
    
    await user.click(screen.getByText('Clickable Card'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('handles null values gracefully', () => {
    render(
      <AdminStatCard 
        title="Metric"
        value={null}
      />
    );
    
    expect(screen.getByText('Metric')).toBeInTheDocument();
    // Should not crash
  });
});
```

---

## ✅ Definition of Done

- [ ] All 5 component test files created
- [ ] All tests passing
- [ ] 80%+ coverage per component
- [ ] Props tested
- [ ] Event handlers tested
- [ ] Edge cases tested
- [ ] No console errors
- [ ] Code reviewed
- [ ] Merged to main

---

## 💡 Tips

1. Use React Testing Library (not Enzyme)
2. Test user behavior, not implementation
3. Use `screen` for element queries
4. Test props variations
5. Test error states
6. Mock child components if needed
7. Test accessibility features
8. Use meaningful test names

---

**Previous Ticket**: ADMIN-MISSING-002 ✅  
**Next Ticket**: ADMIN-MISSING-004 (Integration Tests)

