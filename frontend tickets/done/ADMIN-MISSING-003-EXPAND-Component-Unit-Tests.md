# ADMIN-MISSING-003-EXPAND: Expand Component Unit Tests

**Ticket ID**: ADMIN-MISSING-003-EXPAND  
**Status**: 🔴 NOT STARTED  
**Priority**: 🟠 HIGH  
**Type**: Quality / Testing  
**Estimate**: 1-2 days  
**Blocking Deployment**: YES (need 80%+ coverage)

---

## 📋 Summary

Admin components currently have **only 8 minimal test cases** across 5 components. This ticket requires **expanding test coverage from 30% to 80%+** by adding 40+ additional test cases covering:
- Props variations
- Event handlers
- Edge cases
- Disabled/loading states
- Error states
- User interactions

**Current State**:
- AdminStatCard.test.js: 2 tests (18 lines)
- AdminStatusBadge.test.js: 2 tests (16 lines)
- AdminTable.test.js: 2 tests (38 lines)
- AdminSidebar.test.js: 1 test (42 lines)
- AdminBreadcrumbs.test.js: 1 test (22 lines)
- **Total: 8 tests, ~136 lines**

**Target State**:
- AdminStatCard.test.js: 8-10 tests
- AdminStatusBadge.test.js: 8-10 tests
- AdminTable.test.js: 10-12 tests
- AdminSidebar.test.js: 8-10 tests
- AdminBreadcrumbs.test.js: 6-8 tests
- **Total: 40-50 tests, ~500+ lines**

---

## 🎯 Acceptance Criteria

### 1. AdminStatCard Tests
**Current**: 2 tests (renders label/value, applies styling)  
**Add**: 6-8 more tests

- [ ] Test with different tone values (all tone options)
- [ ] Test with missing optional props (subtitle, icon)
- [ ] Test with very long text (truncation)
- [ ] Test with numeric vs. string values
- [ ] Test with null/undefined values
- [ ] Test CSS class application for each tone
- [ ] Test accessibility attributes (aria-label)

**Example test to add**:
```javascript
it('renders with different tone variants', () => {
  const tones = ['emerald', 'blue', 'amber', 'red'];
  tones.forEach(tone => {
    const { container } = render(
      <AdminStatCard label="Test" value={100} tone={tone} />
    );
    expect(container.querySelector('section')).toHaveClass(`from-${tone}-50`);
  });
});
```

---

### 2. AdminStatusBadge Tests
**Current**: 2 tests (renders status, applies styling)  
**Add**: 6-8 more tests

- [ ] Test all status values (active, inactive, suspended, pending)
- [ ] Test with optional label text
- [ ] Test size variations (small, medium, large)
- [ ] Test with click handler (if interactive)
- [ ] Test disabled state
- [ ] Test with custom className
- [ ] Test color variants for each status
- [ ] Test accessibility (aria-label based on status)

**Example test to add**:
```javascript
describe('AdminStatusBadge - Status Variants', () => {
  const statuses = ['active', 'inactive', 'suspended', 'pending'];
  
  statuses.forEach(status => {
    it(`renders ${status} badge with correct styling`, () => {
      const { container } = render(<AdminStatusBadge status={status} />);
      const badge = container.querySelector('[class*="badge"]');
      
      if (status === 'active') {
        expect(badge).toHaveClass('bg-green-100');
      } else if (status === 'inactive') {
        expect(badge).toHaveClass('bg-gray-100');
      }
      // ... more assertions per status
    });
  });
});
```

---

### 3. AdminTable Tests
**Current**: 2 tests (renders table, renders rows)  
**Add**: 8-10 more tests

- [ ] Test with empty data array
- [ ] Test with large dataset (pagination edge cases)
- [ ] Test sortable column headers (click handler)
- [ ] Test selectable rows (checkbox interaction)
- [ ] Test expandable rows (if applicable)
- [ ] Test with custom cell renderers
- [ ] Test with loading state
- [ ] Test with error state
- [ ] Test accessibility (table headers, roles)
- [ ] Test filtering applied to rows
- [ ] Test pagination controls

**Example tests to add**:
```javascript
describe('AdminTable - Interactions', () => {
  it('renders empty state when data is empty', () => {
    render(<AdminTable columns={mockColumns} data={[]} />);
    expect(screen.getByText(/no data/i)).toBeInTheDocument();
  });

  it('handles column sort on header click', () => {
    const handleSort = jest.fn();
    const columns = [{ key: 'name', label: 'Name', sortable: true }];
    
    render(
      <AdminTable
        columns={columns}
        data={mockData}
        onSort={handleSort}
      />
    );
    
    fireEvent.click(screen.getByText('Name'));
    expect(handleSort).toHaveBeenCalled();
  });

  it('shows loading indicator when loading is true', () => {
    render(
      <AdminTable
        columns={mockColumns}
        data={mockData}
        isLoading={true}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
  });

  it('toggles row selection with checkbox', () => {
    const handleSelectRow = jest.fn();
    render(
      <AdminTable
        columns={mockColumns}
        data={mockData}
        onSelectRow={handleSelectRow}
        selectable={true}
      />
    );
    
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(handleSelectRow).toHaveBeenCalled();
  });
});
```

---

### 4. AdminSidebar Tests
**Current**: 1 test (renders navigation)  
**Add**: 7-9 more tests

- [ ] Test navigation menu rendering
- [ ] Test active menu item highlighting (based on route)
- [ ] Test menu item click handlers
- [ ] Test collapsed/expanded state
- [ ] Test mobile responsive behavior
- [ ] Test custom navigation structure
- [ ] Test accessibility (nav landmark, keyboard nav)
- [ ] Test with different user roles (if role-dependent)
- [ ] Test submenu expansion/collapse

**Example tests to add**:
```javascript
describe('AdminSidebar - Navigation', () => {
  it('highlights active menu item based on current route', () => {
    render(
      <BrowserRouter>
        <AdminSidebar currentPath="/admin/users" />
      </BrowserRouter>
    );
    
    const activeItem = screen.getByRole('link', { name: /users/i });
    expect(activeItem.parentElement).toHaveClass('active');
  });

  it('toggles sidebar collapse/expand', () => {
    const { rerender } = render(<AdminSidebar isCollapsed={false} />);
    const sidebar = screen.getByRole('navigation');
    expect(sidebar).not.toHaveClass('collapsed');
    
    rerender(<AdminSidebar isCollapsed={true} />);
    expect(sidebar).toHaveClass('collapsed');
  });

  it('handles menu item click', () => {
    const handleClick = jest.fn();
    render(
      <AdminSidebar
        items={[
          { label: 'Users', path: '/admin/users', onClick: handleClick }
        ]}
      />
    );
    
    fireEvent.click(screen.getByText('Users'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

---

### 5. AdminBreadcrumbs Tests
**Current**: 1 test (renders breadcrumbs)  
**Add**: 5-7 more tests

- [ ] Test with single breadcrumb
- [ ] Test with multiple breadcrumbs
- [ ] Test breadcrumb linking/navigation
- [ ] Test custom separator
- [ ] Test last breadcrumb (no link)
- [ ] Test with very long breadcrumb text (truncation)
- [ ] Test accessibility (nav landmark, aria-current)

**Example tests to add**:
```javascript
describe('AdminBreadcrumbs - Rendering', () => {
  it('renders single breadcrumb', () => {
    render(
      <AdminBreadcrumbs
        items={[{ label: 'Admin', path: '/admin' }]}
      />
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('renders multiple breadcrumbs with links', () => {
    const items = [
      { label: 'Admin', path: '/admin' },
      { label: 'Users', path: '/admin/users' },
      { label: 'User Detail', path: null }, // Last item, no link
    ];
    
    render(<AdminBreadcrumbs items={items} />);
    
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2); // Only first 2 are links
  });

  it('marks last breadcrumb as current', () => {
    const items = [
      { label: 'Admin', path: '/admin' },
      { label: 'Users', path: null },
    ];
    
    render(<AdminBreadcrumbs items={items} />);
    
    expect(screen.getByText('Users')).toHaveAttribute('aria-current', 'page');
  });
});
```

---

## 📝 Testing Guidelines

### Test Structure (for consistency)
```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminComponent from './AdminComponent';

describe('AdminComponent', () => {
  // Arrange tests
  describe('Rendering', () => {
    it('renders with required props', () => {
      // test
    });
    
    it('renders with optional props', () => {
      // test
    });
  });

  // Behavior tests
  describe('Interactions', () => {
    it('handles click event', () => {
      // test
    });
    
    it('updates state on change', () => {
      // test
    });
  });

  // Edge case tests
  describe('Edge Cases', () => {
    it('handles empty data', () => {
      // test
    });
    
    it('handles null values', () => {
      // test
    });
  });

  // Accessibility tests
  describe('Accessibility', () => {
    it('has proper ARIA labels', () => {
      // test
    });
    
    it('is keyboard navigable', () => {
      // test
    });
  });
});
```

### Coverage Targets
- Each component should have **8-10 tests minimum**
- Test **all props** that affect rendering
- Test **all interactive behaviors** (click, hover, etc.)
- Test **error states** (when applicable)
- Test **edge cases** (empty, null, very long strings)
- Test **accessibility** attributes
- Aim for **80%+ statement coverage** per component

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test AdminStatCard.test.js

# Watch mode during development
npm test -- --watch
```

---

## 📚 Resources

- [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest API Reference](https://jestjs.io/docs/api)
- [Best Practices for Component Testing](https://www.robinwieruch.de/react-testing-library/)
- [Accessibility Testing](https://testing-library.com/docs/queries/about/#priority)

---

## ✅ Definition of Done

- [ ] All 5 components have 8-10 tests each (minimum)
- [ ] All props variations tested
- [ ] All event handlers tested
- [ ] Edge cases covered (empty, null, very long strings)
- [ ] Error states tested (if applicable)
- [ ] Loading states tested (if applicable)
- [ ] Accessibility attributes verified
- [ ] Tests pass locally with `npm test`
- [ ] Coverage report shows 80%+ per component
- [ ] Code review completed
- [ ] No flaky tests (tests run consistently)

---

## 🔗 Related Tickets

- ADMIN-MISSING-001: Store tests ✅ DONE
- ADMIN-MISSING-002-IMPL: Accessibility features 🔴 CRITICAL
- ADMIN-MISSING-004: Page integration tests ✅ DONE
- ADMIN-MISSING-005-IMPL: E2E test examples ❌ NOT STARTED

---

## 📌 Notes

- Tests should be readable and maintainable
- Use descriptive test names (describe what it should do, not what it tests)
- Group related tests with nested `describe` blocks
- Mock external dependencies (API calls, custom hooks)
- Use `fireEvent` for user interactions, `waitFor` for async operations
- Avoid testing implementation details - test behavior instead
- Keep tests isolated (no dependencies between tests)

---

**Created**: April 27, 2026  
**Last Updated**: April 27, 2026  
**Status**: 🔴 NOT STARTED - REQUIRED FOR PRODUCTION DEPLOYMENT
