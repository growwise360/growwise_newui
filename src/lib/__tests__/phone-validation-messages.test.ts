import { validatePhoneWithCountryCode } from '@/lib/phoneValidation';

/** Error messages parents see on the assessment / enroll / contact forms (+1 selected). */
describe('US phone validation messages', () => {
  const check = (input: string) => validatePhoneWithCountryCode('+1', input);

  it('accepts a normal 10-digit number and returns E.164', () => {
    expect(check('9255550142')).toMatchObject({ isValid: true, e164: '+19255550142' });
    expect(check('(925) 555-0142')).toMatchObject({ isValid: true, e164: '+19255550142' });
  });

  it('asks for a phone number when empty', () => {
    expect(check('').errorMessage).toBe('Please enter a phone number');
  });

  it('reports a short number as a length problem, not a country-code problem', () => {
    expect(check('123').errorMessage).toBe('Phone number must have 10 digits');
    expect(check('925555014').errorMessage).toBe('Phone number must have 10 digits');
  });

  it('flags a typed country code', () => {
    expect(check('19255550142').errorMessage).toMatch(/Do not include country code/);
    expect(check('+19255550142').errorMessage).toMatch(/Do not include country code/);
  });

  it('rejects area codes starting with 0 or 1 with a clear message', () => {
    expect(check('1234567890')).toMatchObject({
      isValid: false,
      errorMessage: 'Phone number must start with a digit from 2 to 9',
    });
  });
});
