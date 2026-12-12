import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (...segments: string[]): string => fs.readFileSync(path.join(root, ...segments), 'utf8');

const pageClient = read('src', 'app', '[locale]', 'book-assessment', 'BookAssessmentPageClient.tsx');
const pageServer = read('src', 'app', '[locale]', 'book-assessment', 'page.tsx');
const homeStrip = read('src', 'components', 'sections', 'home', 'HomeCampsStrip.tsx');
const metadataConfig = read('src', 'lib', 'seo', 'metadataConfig.ts');

interface ThankYouEntry {
  metaTitle: string;
  metaDescription: string;
  title: string;
  kicker: string;
  body: string[];
}

const thankYouJson = JSON.parse(read('src', 'data', 'form-thank-you', 'en.json')) as Record<string, unknown>;
const thankYou = thankYouJson['book-assessment'] as ThankYouEntry;

const STALE_DEADLINE = /July\s*31|Jul\.?\s*31|7\/31/i;
const SEASONAL = /summer|back[- ]to[- ]school|July/i;

function metadataEntry(routePath: string): string {
  const start = metadataConfig.indexOf(`'${routePath}': {`);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = metadataConfig.indexOf('\n  },', start);
  return metadataConfig.slice(start, end);
}

describe('book assessment request promise (P0-02)', () => {
  it('has no stale July 31 deadline in book-assessment or homepage promo sources', () => {
    for (const source of [pageClient, pageServer, homeStrip]) {
      expect(source).not.toMatch(STALE_DEADLINE);
    }
    expect(homeStrip).not.toMatch(/Back to School/i);
  });

  it('uses request wording for the primary CTA, with the eligibility/confirm line near it', () => {
    expect(pageClient).toContain("const FREE_ASSESSMENT_CTA_LABEL = 'Request a free 30-minute assessment';");
    expect(pageClient).toContain(
      "\"Math & English, grades 3–12 · Dublin or online · We'll contact you to confirm\"",
    );

    const heroCta = pageClient.indexOf('{FREE_ASSESSMENT_CTA_LABEL}');
    const heroEligibility = pageClient.indexOf('{ASSESSMENT_ELIGIBILITY_LINE}', heroCta);
    expect(heroCta).toBeGreaterThan(0);
    expect(heroEligibility).toBeGreaterThan(heroCta);
    expect(heroEligibility - heroCta).toBeLessThan(400);

    expect(pageClient).not.toContain("Get My Child&apos;s Free Assessment");
    expect(pageClient).not.toContain("Get My Child's Free 30-Min Assessment");
  });

  it('keeps the free brief plan separate from the $49 full diagnostic', () => {
    expect(pageClient).toContain('brief written next-step plan');
    expect(pageClient).toContain('60-Minute Full Diagnostic · $49');
    expect(pageClient).toContain('Comprehensive written plan');
  });

  it('keeps seasonal wording out of the default /book-assessment metadata text', () => {
    const entry = metadataEntry('/book-assessment');
    const textOnly = entry.replace(/image:.*$/m, '');
    expect(textOnly).not.toMatch(SEASONAL);
    expect(textOnly).not.toMatch(STALE_DEADLINE);
    expect(pageServer).not.toMatch(SEASONAL);
  });

  it('thank-you copy says the request was received and staff will confirm — not booked', () => {
    const thankYouMeta = metadataEntry('/book-assessment/thank-you');
    const visible = [thankYou.metaTitle, thankYou.metaDescription, thankYou.title, thankYou.kicker, ...thankYou.body].join(
      ' ',
    );

    expect(thankYou.title).toMatch(/request received/i);
    expect(visible).toMatch(/contact you/i);
    expect(visible).toMatch(/confirm a time/i);
    for (const text of [visible, thankYouMeta]) {
      expect(text).not.toMatch(/you(?:'|’)re booked/i);
      expect(text).not.toMatch(/\bbooking\b/i);
      expect(text).not.toMatch(/confirm your appointment/i);
    }
  });
});
