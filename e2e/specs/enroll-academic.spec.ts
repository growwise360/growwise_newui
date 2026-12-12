import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Academic enrollment form', { tag: '@critical' }, () => {
  test('submits an academic enrollment inquiry without child name or postal code (mocked backend)', async ({ page }) => {
    await page.route('**/api/enroll', async (route) => {
      const body = await route.request().postDataJSON();
      expect(body.fullName).toBe('Parent Name');
      expect(body.postal).toBeUndefined();
      expect(body.marketing_consent).toBe(false);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.goto(localePath('/enroll-academic'));

    await page.getByLabel(/Parent\/Guardian Name/i).fill('Parent Name');
    await expect(page.getByLabel(/Student\/Candidate Name/i)).toHaveCount(0);

    await page.getByText('Select a subject').click();
    await page.getByRole('option', { name: /^Math$/i }).click();

    await page.locator('button', { hasText: 'Select grade level' }).first().click();
    await page.getByRole('option', { name: /^Grade 5$/i }).click();

    await page.getByLabel(/Mobile Phone Number/i).fill('5551234567');
    await page.getByLabel(/Email Address/i).fill('parent@example.com');
    await expect(page.getByLabel(/Postal Code/i)).toHaveCount(0);

    await page.getByRole('checkbox', { name: /I agree to the Terms/i }).check();
    await page.getByRole('button', { name: /Send Enrollment Inquiry/i }).click();

    // Form redirects to thank-you page on success
    await expect(page).toHaveURL(/\/enroll-academic\/thank-you/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /enrollment inquiry/i })).toBeVisible();
  });
});
