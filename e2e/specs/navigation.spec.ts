import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Navigation and layout', { tag: '@critical' }, () => {
  test('header links, cart icon, and enroll CTA work', async ({ page }) => {
    await page.goto(localePath('/'));

    // Header is visible
    await expect(page.getByRole('banner')).toBeVisible({ timeout: 15000 });

    // Request Assessment CTA in header has correct href (P0-02: the form sends a request, staff confirm)
    const requestAssessmentLink = page.getByRole('banner').getByRole('link', { name: /request assessment/i }).first();
    await expect(requestAssessmentLink).toHaveAttribute('href', localePath('/book-assessment'));

    // Cart icon link points to cart page
    const cartLink = page.getByRole('link', { name: /shopping cart/i }).first();
    await expect(cartLink).toHaveAttribute('href', localePath('/cart'));
  });
});
