import { readFileSync } from 'fs';
import path from 'path';

// GGW-53: classes are sold as 3, 6 or 9-month packages, so the copy must not
// describe a single "3-month program", a "3-month commitment" or a minimum enrollment.
const COPY_FILES = [
  'src/lib/math-hub-copy.ts',
  'src/lib/high-school-math-program-copy.ts',
  'src/lib/middle-school-math-program-copy.ts',
  'src/lib/elementary-english-copy.ts',
  'src/lib/schema/course-hub-jsonld-faqs.ts',
  'src/components/courses/EnglishHubPage.tsx',
  'src/components/ElementaryMathPage.tsx',
  'src/components/HighSchoolMathPage.tsx',
];

const OLD_WORDING =
  /3-month (program|commitment|curriculum|blocks?)|minimum 3-month|3-month program structure/i;

describe('package length wording', () => {
  it.each(COPY_FILES)('%s does not describe a single 3-month program', (file) => {
    const source = readFileSync(path.join(process.cwd(), file), 'utf8');
    expect(source).not.toMatch(OLD_WORDING);
  });

  it('the math hub offers 3, 6 or 9-month packages', () => {
    const source = readFileSync(path.join(process.cwd(), 'src/lib/math-hub-copy.ts'), 'utf8');
    expect(source).toContain('3, 6 or 9-month packages');
  });
});
