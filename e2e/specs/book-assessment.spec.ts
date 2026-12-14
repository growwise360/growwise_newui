import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { localePath } from '../localePath';
import { stubRecaptcha } from '../helpers';

/** Let Playwright wait for scrolling, layout stability and an unobstructed pointer target. */
async function clickTrigger(page: Page, testId: string) {
  const trigger = page.locator('#parent-enrollment-form[aria-busy="false"]').getByTestId(testId);
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
}

/** Select a Radix option and confirm the trigger reflects the chosen label. */
async function selectOption(
  page: Page,
  triggerTestId: string,
  optionName: RegExp | string,
  expectedTriggerText: RegExp | string,
) {
  await clickTrigger(page, triggerTestId);
  await page.getByRole('option', { name: optionName }).click();
  await expect(page.locator('#parent-enrollment-form[aria-busy="false"]').getByTestId(triggerTestId)).toContainText(expectedTriggerText, { timeout: 8000 });
}

/** Tests must never create real Cal.com bookings: stop the embed from loading. */
async function blockCalCom(page: Page) {
  await page.route(/https:\/\/(app\.)?cal\.com\/.*/, (route) => route.abort());
}

test.describe('Book assessment form', { tag: '@critical' }, () => {
  test('protects form input until the streamed page is interactive', async ({ page }) => {
    let releaseScripts!: () => void;
    const scriptsReady = new Promise<void>((resolve) => { releaseScripts = resolve; });
    let delayedChunks = 0;
    await page.route('**/_next/static/chunks/*.js', async (route) => {
      delayedChunks += 1;
      await scriptsReady;
      await route.continue();
    });

    const parentName = page.getByLabel(/Parent Name/i);
    const grade = page.getByTestId('assessment-grade-trigger');
    try {
      await page.goto(localePath('/book-assessment'), { waitUntil: 'commit' });
      await expect(parentName).toBeDisabled();
      await expect(grade).toBeDisabled();
      expect(delayedChunks).toBeGreaterThan(0);
    } finally {
      releaseScripts();
    }
    const readyForm = page.locator('#parent-enrollment-form[aria-busy="false"]');
    const readyName = readyForm.getByLabel(/Parent Name/i);
    await expect(readyName).toBeEnabled();
    await expect(readyForm.getByTestId('assessment-grade-trigger')).toBeEnabled();
    await readyName.fill('Ready Parent');
    await selectOption(page, 'assessment-grade-trigger', 'Grade 5', 'Grade 5');
    await expect(readyName).toHaveValue('Ready Parent');
  });

  test('submits free assessment booking with mocked backend', async ({ page }) => {
    await stubRecaptcha(page);
    await blockCalCom(page);

    await page.route('**/api/assessment', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        expect(body.parentName).toBe('Parent Name');
        expect(body.grade).toBe('Grade 5');
        expect(body.subjects).toEqual(['Math']);
        expect(body.sms_consent).toBe(false);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto(localePath('/book-assessment'));

    const form = page.locator('#parent-enrollment-form[aria-busy="false"]');
    await form.getByLabel(/Parent Name/i).fill('Parent Name');
    await form.getByLabel(/Email Address/i).fill('parent@example.com');
    await form.getByLabel(/Phone Number/i).fill('5551234567');

    await selectOption(page, 'assessment-grade-trigger', /^Grade 5$/i, /Grade 5/i);
    await selectOption(page, 'assessment-subject-interest-trigger', /^Math$/i, /Math/i);

    // No visible field-level validation errors before submit
    await expect(page.getByText(/Parent name is required|Email address is required|Phone number is invalid|Grade level is required|Subject interest is required|Consent is required/i)).toHaveCount(0);

    // Scope to the hydrated form: while the page streams in, a second copy of the
    // submit button can exist for a moment, which breaks a page-wide locator.
    const submitBtn = form.getByTestId('assessment-submit');
    await expect(submitBtn).toBeEnabled({ timeout: 15000 });
    await submitBtn.scrollIntoViewIfNeeded();

    const successPath = localePath('/book-assessment/thank-you');
    const thankYouPattern = new RegExp(
      `${successPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\?.*)?$`,
    );
    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes('/api/assessment') && response.request().method() === 'POST',
      ),
      submitBtn.click(),
    ]);

    // GGW-57: the calendar replaces the form on the same page; no navigation, no new tab.
    const bookingStep = page.getByTestId('assessment-booking-step');
    await expect(bookingStep).toBeVisible({ timeout: 20000 });
    await expect(page).toHaveURL(/\/book-assessment(\?.*)?$/);
    await expect(bookingStep.getByRole('heading', { name: /One last step: pick your time/i })).toBeVisible();
    await expect(page.getByTestId('assessment-submit')).toHaveCount(0);

    // Name and email go to Cal.com in the embed config, never in a link on our page.
    const hrefs = await bookingStep.locator('a').evaluateAll((links) =>
      links.map((a) => a.getAttribute('href') ?? ''),
    );
    for (const href of hrefs) {
      expect(href).not.toMatch(/parent%40example|parent@example|[?&](name|email)=/i);
    }

    // Parent leaves the calendar: the pick-your-time state links to the same Cal.com event.
    await bookingStep.getByRole('link', { name: /I.ll book later/i }).click();
    await page.waitForURL(thankYouPattern, { timeout: 20000 });
    await expect(page.getByTestId('form-thank-you')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('heading', { level: 1, name: /pick your time/i })).toBeVisible();
    await expect(page.getByTestId('form-thank-you-primary')).toHaveAttribute(
      'href',
      'https://cal.com/assessmentwithgw/assessment',
    );
  });

  test('goes to the booked state once Cal.com reports the booking', async ({ page }) => {
    await stubRecaptcha(page);
    await blockCalCom(page);
    await page.route('**/api/assessment', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
        return;
      }
      await route.continue();
    });

    await page.goto(localePath('/book-assessment'));
    const form = page.locator('#parent-enrollment-form[aria-busy="false"]');
    await form.getByLabel(/Parent Name/i).fill('Parent Name');
    await form.getByLabel(/Email Address/i).fill('parent@example.com');
    await form.getByLabel(/Phone Number/i).fill('5551234567');
    await selectOption(page, 'assessment-grade-trigger', /^Grade 5$/i, /Grade 5/i);
    await selectOption(page, 'assessment-subject-interest-trigger', /^Math$/i, /Math/i);
    await form.getByTestId('assessment-submit').click();
    await expect(page.getByTestId('assessment-booking-step')).toBeVisible({ timeout: 20000 });

    // Cal.com is blocked in tests, so play its booking event through the queued handlers.
    await page.evaluate(() => {
      type Queue = { q: unknown[][] };
      const cal = (window as Window & { Cal?: { ns: Record<string, Queue> } }).Cal;
      const handlers = (cal?.ns['gw-assessment']?.q ?? []).filter((args) => args[0] === 'on');
      for (const args of handlers) {
        (args[1] as { callback: (e: unknown) => void }).callback({ detail: {} });
      }
    });

    // Booked state; the URL also carries subject + grade band for the tuition link (never parent details).
    await page.waitForURL(/\/book-assessment\/thank-you\?.*\bbooked=1\b/, { timeout: 20000 });
    const bookedUrl = new URL(page.url());
    expect(Object.fromEntries(bookedUrl.searchParams)).toEqual({ subject: 'math', band: 'elementary', booked: '1' });
    expect(bookedUrl.search).not.toMatch(/parent|example|5551234567/i);
    await expect(page.getByRole('heading', { level: 1, name: /You.re booked/i })).toBeVisible({ timeout: 20000 });
    const bookedEvents = await page.evaluate(() =>
      ((window as Window & { dataLayer?: Array<Record<string, unknown>> }).dataLayer ?? []).filter(
        (e) => e.event === 'booking_confirmed',
      ).length,
    );
    expect(bookedEvents).toBeLessThanOrEqual(1);
  });

  test('shows updated assessment positioning and Growy intake helper', async ({ page }) => {
    await page.goto(localePath('/book-assessment'));

    await expect(page.getByRole('heading', { level: 1, name: /Free 40-Minute Assessment/i })).toBeVisible();
    await expect(page.getByText(/Find the exact gap\. Leave with a brief written next-step plan\. No cost, no pressure\./i).first()).toBeVisible();
    await expect(page.getByText(/Leave knowing the exact skill gap\. If we cannot identify it, we.ll run a second session free\./i).first()).toBeVisible();
    await expect(page.getByText(/60-Minute Full Diagnostic · \$49/i).first()).toBeVisible();

    await page.getByText(/60-Minute Full Diagnostic · \$49/i).first().click();
    await page.getByRole('button', { name: /Choose Full Diagnostic/i }).click();
    await expect(page.getByRole('button', { name: /Switch to free assessment/i })).toBeVisible();

    await expect(page.getByRole('heading', { name: /Why families choose GrowWise after comparing options/i })).toBeVisible();

    // The streamed Suspense segment may briefly coexist with its replacement.
    // Assert one live form before interacting, rather than choosing a duplicate.
    await expect(page.locator('#assessment-booking-form')).toHaveCount(1);
    await page.locator('#assessment-booking-form').scrollIntoViewIfNeeded();
    await expect(page.getByText(/Want Growy to help/i)).toBeVisible({ timeout: 8000 });

    await page.getByRole('button', { name: /Let Growy Help/i }).click();
    await expect(page.getByText(/I can help with this/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/How would you like to start/i)).toBeVisible();
  });
});
