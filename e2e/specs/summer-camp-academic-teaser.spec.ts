import { test, expect } from '@playwright/test';
import { localePath } from '../localePath';

test.describe('Summer camp academic teaser band', { tag: '@nightly' }, () => {
  test('shows Summer 2027 coming-soon teaser after the AI & Game Development section', async ({ page }) => {
    await page.goto(localePath('/camps/summer'));

    await expect(page.getByRole('heading', { name: 'Summer 2027 camps — coming soon' })).toBeVisible();

    const teaser = page.getByRole('complementary', { name: /reading, writing, or math support/i });
    await expect(teaser).toBeVisible();
    await expect(teaser.getByText('Summer 2027 · Coming soon')).toBeVisible();
    await expect(teaser.getByText('Grades 1–10 · 2027 dates coming soon')).toBeVisible();
    await expect(teaser).not.toContainText(/\$\d|June 15|Algebra|Geometry/);
    await expect(teaser.getByRole('link', { name: /View academic programs/i })).toHaveAttribute(
      'href',
      /\/camps\/academic-summer-programs-dublin-ca/,
    );

    const campChooser = page.getByRole('group', { name: 'Choose Your Camp' });
    const aiHeading = campChooser.getByRole('heading', { level: 3, name: 'AI & Game Development', exact: true });
    await expect(aiHeading).toBeVisible();

    const teaserAfterAiSection = await campChooser.evaluate((campGroup) => {
      const ai = Array.from(campGroup.querySelectorAll('h3')).find(
        (heading) => heading.textContent?.trim() === 'AI & Game Development',
      );
      const teaserEl = campGroup.querySelector('aside[aria-labelledby="summer-academic-teaser-heading"]');
      if (!ai || !teaserEl) return false;
      return Boolean(ai.compareDocumentPosition(teaserEl) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(teaserAfterAiSection).toBe(true);
  });

  test('does not show duplicate bottom-page academic teaser', async ({ page }) => {
    await page.goto(localePath('/camps/summer'));
    await expect(page.getByRole('heading', { name: 'Need academic support instead?' })).toHaveCount(0);
  });
});
