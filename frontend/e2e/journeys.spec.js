const { test, expect } = require('@playwright/test');

const API = 'http://localhost:8080';
const json = (data, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(data) });

test.describe('Critical user journeys', () => {
  test('an unauthenticated visit to a protected route redirects to login', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  });

  test('a member logs in and lands on the dashboard', async ({ page }) => {
    // Catch-all fallback first (lowest priority), then specific handlers.
    await page.route(`${API}/**`, (route) => route.fulfill(json({ data: null })));
    await page.route(`${API}/auth/login`, (route) =>
      route.fulfill(json({ data: { token: 't', refresh_token: 'r', user: { id: 1, role: 'member', email: 'jo@example.com' } } }))
    );
    await page.route(`${API}/profile`, (route) =>
      route.fulfill(json({ data: { profile: { id: 1, first_name: 'Jo', last_name: 'Lee' } } }))
    );
    await page.route(`${API}/dashboard`, (route) =>
      route.fulfill(json({ data: { quick_stats: {}, recent_workouts: [] } }))
    );

    await page.goto('/login');
    await page.getByLabel('Email').fill('jo@example.com');
    await page.getByLabel('Password').fill('secret1');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText(/Welcome back/i)).toBeVisible();
  });

  test('the register form validates a mismatched password confirmation', async ({ page }) => {
    // Client-side validation runs before any network call, so this journey is
    // deterministic regardless of backend availability.
    await page.goto('/register');
    await page.getByLabel('Email').fill('new@example.com');
    await page.getByLabel('Password', { exact: true }).fill('secret1');
    await page.getByLabel('Confirm Password').fill('different');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Passwords do not match')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Register' })).toBeVisible();
  });

  test('an unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
