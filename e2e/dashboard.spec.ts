import { test, expect } from '@playwright/test';

test.describe('NexusAI SaaS Dashboard Critical Workflows', () => {
  test('redirects unauthenticated visitors from /dashboard to /login and completes sign-in flow', async ({
    page,
  }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole('button', { name: /Sign In to Dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await expect(page.getByText('Monthly Recurring Revenue')).toBeVisible();
    await expect(page.getByText('Customer Workspaces')).toBeVisible();
  });

  test('streams AI Copilot insights when clicking a prompt preset', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Sign In to Dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByRole('button', { name: /Analyze Churn Risk/i }).click();
    await expect(
      page.getByText(/Identify at-risk customer workspaces and recommend a retention playbook\./i)
    ).toBeVisible({ timeout: 10000 });

    const liveRegion = page.locator('[aria-live="polite"]');
    await expect(liveRegion).toContainText(/NexusAI/i, { timeout: 15000 });
  });
});