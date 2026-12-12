import fs from 'node:fs';
import { describe, it, expect } from '@jest/globals';
import path from 'node:path';

const source = fs.readFileSync(
  path.join(process.cwd(), 'src', 'app', '[locale]', 'book-assessment', 'BookAssessmentPageClient.tsx'),
  'utf8',
);

describe('book assessment SMS consent', () => {
  it('starts SMS opt-in unchecked', () => {
    expect(source).toMatch(/\[agreeToCommunications, setAgreeToCommunications\] = useState\(false\)/);
  });

  it('does not require SMS opt-in to validate or submit', () => {
    expect(source).not.toContain('errors.agreeToCommunications');
    expect(source).not.toContain('!agreeToCommunications ||');
    expect(source).toContain('required={false}');
  });

  it('labels the SMS checkbox as optional and sends sms_consent from the checkbox', () => {
    expect(source).toContain('agreeLabel="Optional: I agree to receive SMS');
    expect(source).toContain('sms_consent: agreeToCommunications');
  });

  it('keeps phone and email required', () => {
    expect(source).toContain("errors.email = 'Email address is required'");
    expect(source).toContain('validatePhoneWithCountryCode(formData.countryCode, formData.phone)');
  });

  it('moves focus into the form on CTA jump and names the grade control', () => {
    expect(source).toContain("document.getElementById('parentName')?.focus({ preventScroll: true })");
    expect(source).toContain('aria-label="Child\'s current grade"');
    expect(source).toContain('aria-required="true"');
  });
});
