import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('About and blogs pages', { tag: '@nightly' }, () => {
  test('About page shows mission and contact CTA', async ({ page }) => {
    await page.goto(localePath('/about'));

    await expect(
      page.getByRole('heading', { name: /About/i }),
    ).toBeVisible();

    await expect(
      page.getByRole('banner').getByRole('link', { name: /^Contact(?: Us)?$/i }),
    ).toBeVisible();
    await expect(page.getByRole('banner').getByRole('link', { name: /^Contact(?: Us)?$/i }))
      .toHaveAttribute('href', localePath('/contact'));
  });

  test('Blogs listing page loads and shows posts', async ({ page }) => {
    await page.goto(localePath('/growwise-blogs'));

    await expect(
      page.getByRole('heading', { name: /Blogs|Articles|Resources/i }).first(),
    ).toBeVisible();

    const firstPost = page.getByRole('article').first();
    const readPost = firstPost.getByRole('link', { name: /Read parent guide/i });
    await expect(readPost).toBeVisible();
    const postPath = await readPost.getAttribute('href');
    expect(postPath).toMatch(/^\/growwise-blogs\//);
    await readPost.click();
    await expect(page).toHaveURL(new URL(postPath!, page.url()).toString());
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('Blog pagination stays reachable on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(localePath('/growwise-blogs'));

    const pagination = page.getByRole('navigation', { name: 'Blog pagination' });
    await pagination.scrollIntoViewIfNeeded();
    for (const link of await pagination.getByRole('link').all()) {
      const bounds = await link.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
    }

    await pagination.getByRole('link', { name: '2', exact: true }).click();
    await expect(page).toHaveURL(/\/growwise-blogs\?page=2$/);
    await expect(page.getByRole('heading', { level: 1, name: 'GrowWise Blogs' })).toBeVisible();
  });
});

