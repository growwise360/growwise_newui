import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';
import { MATH_COURSE_PATHS } from '../../src/lib/math-course-paths';

function pathPattern(suffix: string): RegExp {
  return new RegExp(`${suffix.replace(/\//g, '\\/')}$`);
}

test.describe('High school math (canonical page)', { tag: '@critical' }, () => {
  test('/academic/math/high-school points to the Tuition page for prices and keeps trust proof', async ({ page }) => {
    await page.goto(localePath('/academic/math/high-school'), { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /High School Math Tutoring/,
      }),
    ).toBeVisible();

    await expect(page.getByText('150 minutes per week · 3, 6 or 9-month packages · Monthly prices on the Tuition page').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'High School Math Program: 3, 6 or 9-month packages' }).first()).toBeVisible();
    await expect(page.getByText('From $369/month', { exact: true })).toHaveCount(0);
    await expect(page.getByText('$369/mo', { exact: true })).toHaveCount(0);
    await expect(page.getByText('2 Subject', { exact: true })).toHaveCount(0);
    await expect(page.getByText('150 minutes per session').first()).toBeVisible();
    await expect(page.getByText(/AP Precalculus/).first()).toBeVisible();
    await expect(page.getByText('$376/mo', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Free Sunday practice sessions')).toHaveCount(0);
    await expect(page.locator('#courses').first()).toBeVisible();
    await expect(page.getByText('Which situation fits your student?').first()).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Parents choose GrowWise when high school math needs a real plan.',
      }).first(),
    ).toBeVisible();
  });

  test('legacy /courses/math/high-school redirects to canonical URL', async ({ page }) => {
    await page.goto(localePath('/courses/math/high-school'), { waitUntil: 'load' });
    await page.waitForURL(pathPattern(MATH_COURSE_PATHS.highSchool), { timeout: 30000 });
    await expect(page.getByRole('heading', { level: 1, name: /High School Math Tutoring/ })).toBeVisible();
    await expect(page.getByText('$369/mo', { exact: true })).toHaveCount(0);
  });
});
