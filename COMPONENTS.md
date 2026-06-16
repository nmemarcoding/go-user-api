# Component Usage Guide

This guide documents the reusable UI components to ensure consistency across the app.

## Core UI Components

### Button
Location: `src/components/ui/Button.js`

Basic button with variants, loading state, and size options.

**Props:**
- `variant`: `'primary'` | `'secondary'` | `'ghost'` | `'danger'` (default: `'primary'`)
- `loading`: boolean (shows spinner, disables button)
- `disabled`: boolean
- `fullWidth`: boolean (100% width)
- `iconOnly`: boolean (square button for icons)
- `as`: React component (default: `'button'`, can be `'a'` for links)
- `type`: `'button'` | `'submit'` | `'reset'`
- `className`: string (additional Tailwind classes)
- `children`: ReactNode

**Examples:**
```jsx
<Button>Click me</Button>
<Button variant="secondary" disabled>Disabled</Button>
<Button variant="danger">Delete</Button>
<Button loading>Submitting...</Button>
<Button fullWidth>Full Width</Button>
<Button as="a" href="/">Link Button</Button>
<Button iconOnly>→</Button>
```

### Card
Location: `src/components/ui/Card.js`

Container with optional header (title, subtitle, action).

**Props:**
- `title`: string (renders as h2 in header)
- `subtitle`: string (below title)
- `action`: ReactNode (right-aligned in header)
- `className`: string (container classes)
- `contentClassName`: string (content area classes)
- `children`: ReactNode

**Examples:**
```jsx
<Card title="Profile" subtitle="Update your info">
  <ProfileForm />
</Card>

<Card title="Recent Activity" action={<Button>More</Button>}>
  <ActivityList />
</Card>

<Card>No header, just content</Card>
```

## Form Components

### Input
Location: `src/components/forms/Input.js`

Text input with label, helper text, and error state.

**Props:**
- `id`: string (required, for accessibility)
- `label`: string
- `helperText`: string (gray, below input)
- `error`: string (red, replaces helper text)
- `type`: 'text' | 'email' | 'password' | 'number' | etc
- `placeholder`: string
- `value`: string
- `onChange`: (e) => void
- `disabled`: boolean
- `className`: string (additional classes)

**Examples:**
```jsx
<Input
  id="email"
  label="Email"
  type="email"
  placeholder="user@example.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>

<Input
  id="password"
  label="Password"
  type="password"
  error="Password must be 8+ characters"
  helperText="At least 8 characters"
/>
```

### Select
Location: `src/components/forms/Select.js`

Dropdown select for choosing from options.

**Props:**
- `id`: string
- `label`: string
- `value`: string
- `onChange`: (value) => void
- `options`: Array of `{ value, label }`
- `error`: string
- `disabled`: boolean

**Examples:**
```jsx
<Select
  id="role"
  label="Role"
  value={role}
  onChange={setRole}
  options={[
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' },
  ]}
/>
```

### Checkbox
Location: `src/components/forms/Checkbox.js`

Single checkbox with label.

**Props:**
- `id`: string
- `label`: string
- `checked`: boolean
- `onChange`: (checked) => void
- `disabled`: boolean

### RadioGroup
Location: `src/components/forms/RadioGroup.js`

Multiple radio options in a group.

**Props:**
- `id`: string
- `label`: string
- `value`: string
- `onChange`: (value) => void
- `options`: Array of `{ value, label }`

### Textarea
Location: `src/components/forms/Textarea.js`

Multi-line text input (same props as Input).

## Feedback Components

### Loader
Location: `src/components/feedback/Loader.js`

Loading spinner with label.

**Props:**
- `label`: string (default: 'Loading')
- `fullScreen`: boolean (centers on full viewport)

**Examples:**
```jsx
<Loader label="Fetching data..." />
<Loader fullScreen label="Initializing..." />
```

### FullScreenLoader
Location: `src/components/FullScreenLoader.js`

Full-screen loader for app initialization.

**Examples:**
```jsx
{isInitializing && <FullScreenLoader />}
```

### EmptyState
Location: `src/components/feedback/EmptyState.js`

Display when no data to show.

### SuccessState
Location: `src/components/feedback/SuccessState.js`

Confirmation message after successful action.

### InlineError
Location: `src/components/feedback/InlineError.js`

Error message within a section (not form validation).

### Skeleton
Location: `src/components/feedback/Skeleton.js`

Placeholder while loading content.

### Toast
Location: `src/components/feedback/Toast.js`

Toast notifications at bottom of screen.

## Layout Components

### AppHeader
Location: `src/components/layout/AppHeader.js`

Top navigation bar with user menu.

### BottomNav
Location: `src/components/layout/BottomNav.js`

Mobile bottom navigation (tab bar on mobile).

### PageHeader
Location: `src/components/layout/PageHeader.js`

Page title and breadcrumbs.

**Props:**
- `title`: string
- `subtitle`: string
- `action`: ReactNode (right-aligned)

### MobileMenuDrawer
Location: `src/components/layout/MobileMenuDrawer.js`

Slide-out menu for mobile navigation.

## Component Usage Patterns

### Always Use Shared Components
✅ Good - Reuses consistent Button:
```jsx
import Button from '../components/ui/Button';

export function MyPage() {
  return <Button>Click me</Button>;
}
```

❌ Bad - Creates custom button:
```jsx
export function MyPage() {
  return <button className="...">Click me</button>;
}
```

### Prop Drilling vs State
Use shared components to minimize prop drilling:
```jsx
// ❌ Bad: pass Button props through 5 components
<Parent isLoading={isLoading} disabled={disabled} />

// ✅ Good: Button handles its own state
<Button loading={isLoading} disabled={disabled} />
```

### Error Handling
Always display errors consistently:
```jsx
<Input
  id="email"
  label="Email"
  error={errors.email} // Show backend error
  helperText="your@email.com" // Show format hint
/>
```

### Accessibility
All inputs must have `id` and `label`:
```jsx
<Input id="search" label="Search" /> // Good
<input placeholder="Search" /> // Bad - no label
```

## Common Component Combinations

### Form in a Card
```jsx
<Card title="Edit Profile">
  <form onSubmit={handleSubmit}>
    <Input id="name" label="Name" value={name} onChange={setName} />
    <Select id="role" label="Role" value={role} onChange={setRole} options={roles} />
    <Button type="submit" fullWidth>Save</Button>
  </form>
</Card>
```

### List with Empty State
```jsx
<Card title="Items">
  {items.length === 0 ? (
    <EmptyState>No items yet</EmptyState>
  ) : (
    <ul>
      {items.map(item => <li key={item.id}>{item.name}</li>)}
    </ul>
  )}
</Card>
```

### Loading State
```jsx
<Card title="Data">
  {isLoading ? (
    <Skeleton count={3} />
  ) : (
    <DataList data={data} />
  )}
</Card>
```

## Styling

All components use Tailwind CSS. Custom styling should use Tailwind classes:

```jsx
<Card className="bg-blue-50" contentClassName="p-8">
  <Input className="rounded-lg" />
</Card>
```

Avoid inline styles. Use Tailwind's design system:
- Colors: Use CSS variable theme colors
- Spacing: Use Tailwind spacing scale (4px increments)
- Typography: Use Tailwind text utilities

## Creating New Components

When creating a new component:
1. Check if an existing component can be reused
2. If creating new, place in appropriate folder (`ui/`, `forms/`, etc)
3. Create test file (`ComponentName.test.js`)
4. Document in this guide
5. Use shared components inside
6. Export as default export

Example:
```jsx
// src/components/ui/Badge.js
function Badge({ children, variant = 'default' }) {
  const styles = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
  };
  return <span className={`px-2 py-1 rounded ${styles[variant]}`}>{children}</span>;
}
export default Badge;
```

## Variant Reference

### Button Variants
- `primary`: Brand color, use for primary actions
- `secondary`: Border style, use for secondary actions
- `ghost`: Transparent, use for tertiary actions
- `danger`: Red, use for destructive actions (delete, etc)

### Card Variants
No variants - use `className` for customization.

### Input Variants
No variants - state is determined by `error` prop.

---

For questions or to add new shared components, refer to the existing patterns and follow the established structure.
