import { test, expect } from '@playwright/test';
import { ONLINE_SCIENCE_COURSES, PUBLISHED_ONLINE_SCIENCE_COURSES } from '../../src/data/online-science-courses';


test.describe('Online launch regression checks', { tag: '@critical' }, () => {
  test('published online routes return 200 and unknown paths remain 404', async ({ request }) => {
    for (const path of ['/pricing', '/online-tutoring', ...PUBLISHED_ONLINE_SCIENCE_COURSES.map(({ slug }) => `/academic/science/${slug}`)]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
    }
    for (const course of ONLINE_SCIENCE_COURSES.filter((item) => !PUBLISHED_ONLINE_SCIENCE_COURSES.includes(item))) {
      expect((await request.get(`/academic/science/${course.slug}`)).status(), course.slug).toBe(404);
    }
    expect((await request.get('/not-a-growwise-page-pr408')).status()).toBe(404);
  });

  test('public locale prefixes redirect once while clean paths remain reachable', async ({ request }) => {
    for (const path of ['/pricing', '/book-assessment']) {
      const clean = await request.get(path, { maxRedirects: 0 });
      expect(clean.status(), path).toBe(200);
      for (const locale of ['en', 'hi']) {
        const response = await request.get(`/${locale}${path}`, { maxRedirects: 0 });
        expect([301, 308]).toContain(response.status());
        const location = response.headers().location;
        expect(new URL(location, response.url()).pathname).toBe(path);
        expect((await request.get(location)).status()).toBe(200);
      }
    }
  });

  test('assessment offers Grades 3–12 and rejects Grade 1 and 2 prefills', async ({ page }) => {
    await page.route('**/api/**', (route) => route.request().method() === 'GET' ? route.continue() : route.abort());
    await page.goto('/book-assessment');
    const grade = page.locator('#main-content').getByTestId('assessment-grade-trigger');
    await grade.click();
    await expect(page.getByRole('option')).toHaveCount(10);
    await expect(page.getByRole('option', { name: 'Grade 1', exact: true })).toHaveCount(0);
    await expect(page.getByRole('option', { name: 'Grade 2', exact: true })).toHaveCount(0);
    await expect(page.getByRole('option', { name: 'Grade 3', exact: true })).toBeVisible();
    await expect(page.getByRole('option', { name: 'Grade 12', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    for (const invalid of ['Grade 1', 'Grade 2']) {
      await page.goto(`/book-assessment?grade=${encodeURIComponent(invalid)}`);
      await expect(grade).toContainText('Select grade');
    }
    await page.goto('/book-assessment?grade=Grade%2012');
    await expect(grade).toContainText('Grade 12');
  });

  for (const [mode, viewport] of [
    ['desktop', { width: 1440, height: 1000 }],
    ['mobile', { width: 390, height: 844 }],
  ] as const) {
    test.describe(mode, () => {
      test.use({ viewport });
      test.beforeEach(async ({ page, baseURL }) => {
        const origin = new URL(baseURL!).origin;
        await page.route('**/*', (route) => {
          const request = route.request();
          if (new URL(request.url()).origin !== origin || request.method() !== 'GET') return route.abort();
          return route.continue();
        });
      });

      test('pricing calculator shows sheet prices and passes the class to the assessment', async ({ page, baseURL }) => {
        await page.goto('/pricing?format=online');
        const choose = (group: string, option: string) =>
          page.getByRole('group', { name: group }).getByRole('button', { name: option, exact: true }).click();
        await expect(page.getByRole('group', { name: 'Format' }).getByRole('button', { name: 'Live online' })).toHaveAttribute('aria-pressed', 'true');
        for (const { grade, subject, level, price } of [
          { grade: 'Elementary 3–5', subject: 'Math', level: 'Core', price: '$295' },
          { grade: 'Middle 6–8', subject: 'Math', level: 'Advanced', price: '$359' },
          { grade: 'High school 9–12', subject: 'English', level: 'Core', price: '$325' },
          { grade: 'High school 9–12', subject: 'Math', level: 'Core', price: '$449' },
        ]) {
          await choose('Grade', grade);
          await choose('Subject', subject);
          await choose('Level', level);
          await expect(page.getByTestId('pricing-monthly')).toHaveText(price);
        }
        await page.getByRole('button', { name: /^3 months in 2 payments/ }).click();
        await expect(page.getByTestId('total-pay')).toHaveText('$772.50');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
        // Two identical links (the "You pay" card and the bottom call to action); use the card's.
        const cta = page.getByRole('link', { name: 'Book a free assessment', exact: true }).first();
        const url = new URL((await cta.getAttribute('href'))!, baseURL);
        expect(url.searchParams.has('grade')).toBe(false);
        await cta.click();
        await expect(page.getByTestId('assessment-grade-trigger')).not.toContainText(/Grade\s+\d/);
        await expect(page.locator('#mainConcern')).toHaveValue('Package interest: Live online · Math · High school 9–12 · Core · 3 months in 2 payments');
      });

      test('an explicitly selected grade and subject still reach the assessment', async ({ page }) => {
        await page.goto('/online-tutoring');
        await page.getByLabel(/^Student grade/).selectOption('12');
        await page.getByLabel(/^Subject/).selectOption('English');
        await page.getByRole('button', { name: 'Continue with parent or guardian', exact: true }).click();
        await expect(page.getByTestId('assessment-grade-trigger')).toContainText('Grade 12');
        await expect(page.locator('#subjectInterest')).toContainText('English');
      });

      test('summer program details have no empty claim items', async ({ page }) => {
        await page.goto('/camps/high-school-summer-intensive-dublin-ca');
        const details = page.getByRole('region', { name: 'Program details', exact: true });
        await expect(details).toHaveText('Max 8 per class');
        await expect(details.locator('.w-px')).toHaveCount(0);
        await expect(details.locator('span:empty, div:empty')).toHaveCount(0);
      });
    });
  }
});
