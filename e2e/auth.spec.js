const { test, expect } = require('@playwright/test');

// Scaffold E2E suite. Demonstrates the two patterns every flow test reuses:
//  1. Navigating the real app in a browser and asserting rendered UI.
//  2. Mocking API calls deterministically with page.route(...) so no live
//     backend is required.
test.describe('Login page', () => {
  test('renders the login form', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('submits credentials to the auth API (mocked)', async ({ page }) => {
    let loginPayload = null;

    await page.route('**/auth/login', async (route) => {
      loginPayload = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { token: 'e2e-token', refresh_token: 'e2e-refresh', user: { id: 1 } } }),
      });
    });

    await page.goto('/login');
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect.poll(() => loginPayload).toMatchObject({ email: 'user@example.com' });
  });
});
