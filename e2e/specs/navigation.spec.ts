import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Navigation and layout', { tag: '@critical' }, () => {
  test('header links, cart icon, and enroll CTA work', async ({ page }) => {
    await page.goto(localePath('/'));

    // Header is visible
    await expect(page.getByRole('banner')).toBeVisible({ timeout: 15000 });

    // Book Free Assessment CTA in header has correct href (P0-02: the form sends a request, staff confirm)
    const assessmentLink = page.getByRole('banner').getByRole('link', { name: /book free assessment/i }).first();
    await expect(assessmentLink).toHaveAttribute('href', localePath('/book-assessment'));
    await expect(page.getByRole('banner').getByText(/request assessment/i)).toHaveCount(0);

    // Tuition opens /pricing; the logo opens the homepage
    await expect(page.getByRole('banner').getByRole('link', { name: 'Tuition', exact: true }).first()).toHaveAttribute('href', localePath('/pricing'));
    await expect(page.getByRole('banner').getByRole('link', { name: 'GrowWise home' })).toHaveAttribute('href', localePath('/'));

    // Cart icon link points to cart page
    const cartLink = page.getByRole('link', { name: /shopping cart/i }).first();
    await expect(cartLink).toHaveAttribute('href', localePath('/cart'));
  });
});
