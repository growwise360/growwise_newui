import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

/**
 * /camps/summer in "Summer 2027 coming soon" mode: "Join Early-Bird Waitlist" opens a modal on the
 * page (no trip to /contact). The API is mocked, so no real email or Brevo contact is created.
 * Skips itself while the 2026 season is still running (the waitlist buttons only show after it).
 */
test.describe('Summer camp early-bird waitlist modal', { tag: '@nightly' }, () => {
  test('opens the waitlist modal on the page and shows the confirmation after submit', async ({ page }) => {
    const posted: Array<Record<string, unknown>> = [];
    await page.route('**/api/summer-camp-summercamp', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue();
        return;
      }
      posted.push(route.request().postDataJSON() as Record<string, unknown>);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: "You're on the waitlist." }),
      });
    });

    await page.goto(localePath('/camps/summer'));
    const waitlistCta = page.getByRole('link', { name: /join early-bird waitlist/i }).first();
    test.skip(!(await waitlistCta.isVisible().catch(() => false)), 'Summer 2026 season is still running');

    const startUrl = page.url();
    const dialog = page.getByRole('dialog');
    // Retry the click once: in `next dev` the first click can land before hydration.
    await expect(async () => {
      await waitlistCta.click();
      await expect(dialog).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });

    expect(page.url()).toBe(startUrl);
    await expect(dialog.getByRole('heading', { name: /join the summer 2027 waitlist/i })).toBeVisible();

    await dialog.getByLabel(/parent name/i).fill('E2E Parent');
    await dialog.locator('#summercamp-email').fill('waitlist.e2e@example.com');
    await dialog.locator('#summercamp-phone').fill('925-555-0100');
    await dialog.locator('#summercamp-grade').selectOption('5');
    await dialog.locator('#summercamp-interest').selectOption('robotics');
    await dialog.getByRole('button', { name: /join the waitlist/i }).click();

    await expect(page.getByTestId('summer-lead-success')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /you're on the list/i })).toBeVisible();
    expect(page.url()).toBe(startUrl);

    expect(posted).toHaveLength(1);
    expect(posted[0]).toMatchObject({
      mode: 'waitlist',
      parentName: 'E2E Parent',
      email: 'waitlist.e2e@example.com',
      phone: '925-555-0100',
      childGrade: '5',
      campInterest: 'robotics',
    });

    const leadEvents = await page.evaluate(() => {
      const dl = (window as Window & { dataLayer?: Array<Record<string, unknown>> }).dataLayer ?? [];
      return dl.filter((e) => e.event === 'generate_lead' && e.lead_source === 'summer_waitlist').length;
    });
    expect(leadEvents).toBe(1);

    await page.getByRole('button', { name: /back to summer camps/i }).click();
    await expect(dialog).toBeHidden();
  });
});
