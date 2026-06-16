# ADMIN-MISSING-005: E2E Test Examples & Documentation

**Status**: Ready to Start  
**Priority**: 🟡 High  
**Estimate**: 1-2 days  
**Dependencies**: All admin pages and tests complete

---

## 📋 Objective

Create example E2E test files and documentation showing how to test critical admin dashboard workflows using Cypress or Playwright.

---

## 🎯 Acceptance Criteria

- [ ] E2E tests directory created
- [ ] Cypress example tests created (or Playwright)
- [ ] 4+ critical workflows tested
- [ ] Example test documentation
- [ ] README for E2E testing
- [ ] Tests can run and pass
- [ ] GitHub Actions workflow example
- [ ] Test reporting configured

---

## 📁 Structure

```
e2e/
├── fixtures/
│   └── admin-test-data.json
├── specs/
│   ├── admin-dashboard.cy.js
│   ├── admin-users.cy.js
│   ├── admin-settings.cy.js
│   └── admin-broadcast.cy.js
├── support/
│   ├── commands.js
│   ├── e2e.js
│   └── helpers.js
├── cypress.config.js
└── README.md
```

---

## 💻 Cypress Example Tests

### File: `e2e/specs/admin-dashboard.cy.js`

```javascript
describe('Admin Dashboard E2E Tests', () => {
  beforeEach(() => {
    // Login as admin
    cy.visit('/login');
    cy.get('input[type="email"]').type('admin@yahoo.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    // Navigate to admin
    cy.visit('/admin');
    cy.get('h1').should('contain', 'Admin Dashboard');
  });

  it('should load dashboard with metrics', () => {
    // Check metrics cards display
    cy.get('[data-testid="metric-card"]').should('have.length', 4);
    cy.contains('Total Users').should('be.visible');
    cy.contains('Active Users').should('be.visible');
    cy.contains('New Today').should('be.visible');
    cy.contains('Uptime').should('be.visible');
  });

  it('should display system health status', () => {
    // Check health section
    cy.get('[data-testid="health-status"]').should('be.visible');
    cy.contains('API').should('contain', 'healthy');
    cy.contains('Database').should('contain', 'healthy');
  });

  it('should show charts with data', () => {
    // Check charts render
    cy.get('canvas').should('have.length.greaterThan', 0);
  });

  it('should display recent users table', () => {
    // Check recent users
    cy.get('table').should('be.visible');
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
  });

  it('should navigate to users page from quick actions', () => {
    cy.contains('Manage Users').click();
    cy.url().should('include', '/admin/users');
    cy.get('h1').should('contain', 'User Management');
  });
});
```

### File: `e2e/specs/admin-users.cy.js`

```javascript
describe('Admin Users Management E2E Tests', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
    cy.visit('/admin/users');
  });

  it('should load users list', () => {
    cy.get('table').should('be.visible');
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
  });

  it('should search users', () => {
    // Type in search
    cy.get('input[placeholder*="Search"]').type('john{enter}', { delay: 100 });
    
    // Results should filter
    cy.get('table tbody tr').each($row => {
      cy.wrap($row).should('contain', 'john');
    });
  });

  it('should filter users by status', () => {
    // Open status filter
    cy.get('select[aria-label*="Status"]').select('active');
    
    // Results should be filtered
    cy.get('table tbody tr').each($row => {
      cy.wrap($row).should('contain', 'Active');
    });
  });

  it('should paginate users', () => {
    // Click next page
    cy.contains('Next').click();
    cy.url().should('include', 'page=2');
    
    // Should show page 2 users
    cy.contains('Page 2 of').should('be.visible');
  });

  it('should sort users by column', () => {
    // Click name header to sort
    cy.contains('th', 'Name').click();
    
    // Should add sort indicator
    cy.contains('th', 'Name').should('have.attr', 'aria-sort', 'ascending');
  });

  it('should select and perform batch action', () => {
    // Select first user
    cy.get('input[type="checkbox"]').first().check();
    
    // Batch action button should appear
    cy.contains('Mark Active').should('be.visible');
    
    // Click action
    cy.contains('Mark Active').click();
    
    // Should confirm
    cy.contains('Are you sure').should('be.visible');
    cy.contains('button', 'Confirm').click();
  });

  it('should navigate to user detail', () => {
    // Click user row
    cy.get('table tbody tr').first().contains('a', 'View').click();
    
    // Should navigate to detail page
    cy.url().should('include', '/admin/users/');
    cy.get('h1').should('contain', 'User Detail');
  });

  it('should update user status', () => {
    // Navigate to detail
    cy.get('table tbody tr').first().contains('a', 'View').click();
    
    // Click status change button
    cy.contains('Change Status').click();
    
    // Select new status
    cy.contains('Inactive').click();
    
    // Confirm
    cy.contains('button', 'Update').click();
    
    // Should show success
    cy.contains('Status updated').should('be.visible');
  });
});
```

### File: `e2e/specs/admin-settings.cy.js`

```javascript
describe('Admin Settings E2E Tests', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
    cy.visit('/admin/settings');
  });

  it('should load settings page', () => {
    cy.get('h1').should('contain', 'System Settings');
    cy.get('[role="group"]').should('have.length.greaterThan', 0);
  });

  it('should change a setting', () => {
    // Find SMTP Host setting
    cy.contains('label', 'SMTP Host').parents('div').within(() => {
      cy.get('input').clear().type('smtp.newemail.com');
    });
    
    // Setting should be marked as changed
    cy.contains('1 setting has unsaved changes').should('be.visible');
  });

  it('should save settings', () => {
    // Change a setting
    cy.contains('label', 'SMTP Host').parents('div').within(() => {
      cy.get('input').clear().type('smtp.test.com');
    });
    
    // Save
    cy.contains('button', 'Save changes').click();
    
    // Should show success
    cy.contains('Settings saved').should('be.visible');
  });

  it('should cancel unsaved changes', () => {
    // Change setting
    cy.contains('label', 'SMTP Host').parents('div').within(() => {
      cy.get('input').clear().type('smtp.cancel.com');
    });
    
    // Cancel
    cy.contains('button', 'Cancel').click();
    
    // Confirm cancel
    cy.contains('button', 'Discard').click();
    
    // Should revert
    cy.contains('0 settings have unsaved changes').should('be.visible');
  });

  it('should toggle boolean settings', () => {
    // Find boolean setting
    cy.contains('label', 'Enable TLS').parents('div').within(() => {
      cy.get('input[type="checkbox"]').click();
    });
    
    // Should mark as changed
    cy.contains(/\d+ setting.* unsaved/).should('be.visible');
  });
});
```

### File: `e2e/specs/admin-broadcast.cy.js`

```javascript
describe('Admin Broadcast Notifications E2E Tests', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
    cy.visit('/admin/broadcast');
  });

  it('should load broadcast form', () => {
    cy.get('h1').should('contain', 'Broadcast Notification');
    cy.get('input[placeholder*="title"]').should('be.visible');
    cy.get('textarea[placeholder*="message"]').should('be.visible');
  });

  it('should create notification for all users', () => {
    // Select all users
    cy.get('input[value="all"]').click();
    
    // Fill form
    cy.get('select[aria-label*="Type"]').select('announcement');
    cy.get('input[placeholder*="title"]').type('Important Update');
    cy.get('textarea[placeholder*="message"]').type('Please update your app');
    
    // Show preview
    cy.contains('Preview').click();
    cy.contains('Important Update').should('be.visible');
    
    // Send
    cy.contains('Send').click();
    
    // Confirm
    cy.contains('Send to all users').should('be.visible');
    cy.contains('button', 'Confirm').click();
    
    // Should show success
    cy.contains('Notification sent').should('be.visible');
  });

  it('should schedule notification', () => {
    // Select schedule option
    cy.get('input[value="schedule"]').click();
    
    // Fill form
    cy.get('input[placeholder*="title"]').type('Scheduled Update');
    cy.get('textarea[placeholder*="message"]').type('Coming tomorrow');
    
    // Set schedule time
    cy.get('input[type="datetime-local"]').type('2026-04-28T10:00');
    
    // Send
    cy.contains('Send').click();
    cy.contains('button', 'Confirm').click();
    
    // Should show scheduled confirmation
    cy.contains('Notification scheduled').should('be.visible');
  });

  it('should show validation errors', () => {
    // Try to send without title
    cy.contains('Send').click();
    
    // Should show error
    cy.contains('Title is required').should('be.visible');
  });
});
```

---

## 🛠️ Setup Files

### File: `e2e/support/commands.js`

```javascript
Cypress.Commands.add('loginAsAdmin', () => {
  cy.visit('/login');
  cy.get('input[type="email"]').type('admin@yahoo.com');
  cy.get('input[type="password"]').type('password123');
  cy.get('button[type="submit"]').click();
  cy.url().should('not.include', '/login');
});

Cypress.Commands.add('logout', () => {
  cy.contains('button', 'Logout').click();
  cy.url().should('include', '/login');
});

Cypress.Commands.add('navigateToAdmin', (path = '') => {
  cy.visit(`/admin${path}`);
});
```

### File: `e2e/cypress.config.js`

```javascript
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents(on, config) {
      // plugins
    },
    specPattern: 'e2e/specs/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'e2e/support/e2e.js',
    video: true,
    screenshotOnRunFailure: true,
  },
  defaultCommandTimeout: 10000,
  requestTimeout: 10000,
});
```

---

## 📖 README: E2E Testing Guide

```markdown
# Admin Dashboard E2E Tests

End-to-end tests for the admin dashboard using Cypress.

## Setup

```bash
npm install --save-dev cypress
npm run cypress:open
```

## Running Tests

```bash
# Interactive mode
npm run cypress:open

# Headless mode
npm run cypress:run

# Run specific test
npm run cypress:run --spec "e2e/specs/admin-users.cy.js"
```

## Critical Workflows Tested

1. **Admin Login → Dashboard**
   - User logs in as admin
   - Dashboard loads with metrics
   - System health displays

2. **User Management Flow**
   - List users
   - Search/filter users
   - Paginate results
   - Update user status
   - View user details

3. **Settings Management**
   - View all settings
   - Change settings
   - Save changes
   - Cancel unsaved changes

4. **Broadcast Notifications**
   - Create notification
   - Preview notification
   - Send to all users
   - Schedule notifications

## Best Practices

- Use `cy.loginAsAdmin()` to start authenticated
- Use data-testid attributes for selectors
- Avoid clicking by text when possible
- Wait for elements with `should()`
- Use `cy.contains()` for text matching
- Clear cache between tests
```

---

## ✅ Definition of Done

- [ ] Cypress (or Playwright) installed
- [ ] 4 E2E test files created (dashboard, users, settings, broadcast)
- [ ] 20+ E2E test cases total
- [ ] All tests passing
- [ ] Support commands created
- [ ] Config file created
- [ ] README documentation
- [ ] CI/CD integration example
- [ ] Code reviewed
- [ ] Merged to main

---

## 🎬 GitHub Actions Workflow Example

```yaml
name: E2E Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  cypress-tests:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
        
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build
      
      - name: Start dev server
        run: npm run dev &
        
      - name: Run Cypress tests
        uses: cypress-io/github-action@v5
        with:
          spec: e2e/specs/**/*.cy.js
          
      - name: Upload videos
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: cypress-videos
          path: cypress/videos
```

---

**Previous Ticket**: ADMIN-MISSING-004 ✅  
**Status**: Final admin dashboard task

