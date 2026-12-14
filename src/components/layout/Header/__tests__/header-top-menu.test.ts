import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { FALLBACK_MENU_ITEMS } from '@/components/layout/Header/constants';
import type { MenuItem } from '@/components/layout/Header/types';

const headerJson = JSON.parse(
  readFileSync(join(process.cwd(), 'public/api/mock/en/header.json'), 'utf8'),
) as { menuItems: MenuItem[] };
const footerJson = readFileSync(join(process.cwd(), 'public/api/mock/en/footer.json'), 'utf8');

/** Top-level items the header shows ("enroll" lives in the utility area, hidden items are dropped). */
function shownTopLevel(items: MenuItem[]) {
  return items.filter((item) => item.visible !== false && item.key !== 'enroll');
}

describe.each<[string, MenuItem[]]>([
  ['FALLBACK_MENU_ITEMS', FALLBACK_MENU_ITEMS],
  ['public/api/mock/en/header.json', headerJson.menuItems],
])('header top menu (%s)', (_source, items) => {
  it('reads Academic · Coding & AI · Resources · About · Contact · Tuition', () => {
    expect(shownTopLevel(items).map((item) => item.label)).toEqual([
      'Academic',
      'Coding & AI',
      'Resources',
      'About',
      'Contact',
      'Tuition',
    ]);
  });

  it('has no Home or top-level Online Tutoring item', () => {
    expect(items.some((item) => item.key === 'home' || item.href === '/')).toBe(false);
    expect(items.some((item) => item.href === '/online-tutoring')).toBe(false);
  });

  it('links Tuition to /pricing', () => {
    expect(items.find((item) => item.key === 'tuition')).toMatchObject({ label: 'Tuition', href: '/pricing', type: 'simple' });
  });

  it('puts Live online classes in the Academic dropdown, linking to /online-tutoring', () => {
    const academic = items.find((item) => item.key === 'academic');
    expect(academic?.dropdown?.items.find((item) => item.key === 'liveOnline')).toMatchObject({
      title: 'Live online classes',
      href: '/online-tutoring',
    });
  });

  it('never says "Request Assessment"', () => {
    expect(JSON.stringify(items)).not.toMatch(/Request Assessment/);
  });
});

describe('header source files', () => {
  it('header.json has no "Request Assessment" anywhere', () => {
    expect(JSON.stringify(headerJson)).not.toMatch(/Request Assessment/);
  });

  it.each<string>(['UtilityIcons.tsx', 'MobileNavigation.tsx'])('%s labels the orange button "Book Free Assessment"', (file) => {
    const source = readFileSync(join(process.cwd(), 'src/components/layout/Header', file), 'utf8');
    expect(source).toContain('Book Free Assessment');
    expect(source).not.toContain('Request Assessment');
  });
});

describe('footer', () => {
  it('keeps Online Tutoring and links Tuition to /pricing', () => {
    expect(footerJson).toContain('"href": "/online-tutoring"');
    expect(footerJson).toMatch(/"label": "Tuition",\s*"href": "\/pricing"/);
    expect(footerJson).not.toContain('"label": "Pricing"');
  });
});
