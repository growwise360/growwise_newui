import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Academic landing page', { tag: '@nightly' }, () => {
  test('shows key academic content and links', async ({ page }) => {
    await page.goto(localePath('/academic'));

    // Must be exact: /Our Academic Programs/i also matches “Why Choose Our Academic Programs?”
    await expect(
      page.getByRole('heading', { name: 'Our Academic Programs', exact: true }),
    ).toBeVisible();

    // Primary conversion CTA: request a free assessment (a link to /book-assessment).
    const assessmentCta = page.getByRole('link', { name: /Request a Free Assessment/i }).first();
    await expect(assessmentCta).toBeVisible();
    await expect(assessmentCta).toHaveAttribute('href', /\/book-assessment/);
  });
});
