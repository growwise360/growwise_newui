import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

const STUDENT_LOGIN_URL = 'https://thegrowwise.com/tutor-login-5/?utm_source=gwstudents';

test.describe('Student login redirect', { tag: '@critical' }, () => {
  test('redirects the existing login URL to the external portal', async ({ request }) => {
    const response = await request.get(localePath('/student-login'), { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(STUDENT_LOGIN_URL);
  });

  for (const width of [390, 1440]) {
    test(`opens the external login page from the header at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      // `/student-login` is a server 307 (next.config redirects). Playwright cannot stub a request
      // reached through a server redirect, so assert the redirected request itself; this keeps the
      // test independent of the external WordPress site's health.
      await page.goto(localePath('/'));
      const portalRequest = page.waitForRequest((req) => req.url() === STUDENT_LOGIN_URL);
      await page.locator('header').getByRole('link', {
        name: 'Student Login', exact: true,
      }).click();

      const request = await portalRequest;
      expect(request.redirectedFrom()?.url()).toMatch(/\/student-login$/);
    });
  }
});
