import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Free Resources & Courses page', { tag: '@nightly' }, () => {
  test('lists free online courses that open on the course site in a new tab', async ({ page }) => {
    const response = await page.goto(localePath('/resources/free-courses'));
    expect(response?.status()).toBe(200);
    await expect(page.locator('main h1')).toHaveText('Free online courses and self-assessments');

    const courseLinks = page.getByTestId('free-course-link');
    await expect(courseLinks).toHaveCount(12);
    for (const link of await courseLinks.all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\/thegrowwise\.com\/courses\/[a-z0-9-]+\/$/);
      await expect(link).toHaveAttribute('target', '_blank');
    }
    await expect(page.getByTestId('free-courses-browse-all')).toHaveAttribute('href', 'https://thegrowwise.com/courses/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/resources\/free-courses$/);
  });

  test('footer bar and Student Corner link to the page', async ({ page }) => {
    await page.goto(localePath('/resources/student-corner'));
    const bar = page.getByRole('region', { name: 'Free online courses and self-assessments' });
    await expect(bar.getByRole('link', { name: /Browse Free Courses & Assessments/ })).toHaveAttribute('href', /\/resources\/free-courses$/);

    await page.locator('#free-courses').getByRole('link', { name: 'View Courses' }).click();
    await expect(page).toHaveURL(/\/resources\/free-courses$/);
  });
});
