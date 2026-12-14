import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('STEAM landing page', { tag: '@nightly' }, () => {
  test('shows STEAM overview and key CTAs', async ({ page }) => {
    await page.goto(localePath('/steam'));

    await expect(
      page.getByRole('heading', { name: 'Our STEAM Programs', exact: true }),
    ).toBeVisible();

    // Primary header CTA is "Book Free Assessment" (header/banner, not footer or sidebar)
    const headerCta = page.getByRole('banner').getByRole('link', { name: /Book Free Assessment/i }).first();
    await expect(headerCta).toBeVisible();
    await expect(headerCta).toHaveAttribute('href', /\/book-assessment$/);
  });
});

