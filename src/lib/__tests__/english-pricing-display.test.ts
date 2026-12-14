import * as englishPricing from '@/lib/english-pricing-display'

describe('english-pricing-display', () => {
  it('exposes only the trial session fee', () => {
    expect(englishPricing.ENGLISH_TRIAL_SESSION_FEE_USD).toBe(45)
  })

  // GGW-53: class package prices are shared only in private offers, never on public pages.
  it('has no monthly class price helpers', () => {
    expect(Object.keys(englishPricing)).toEqual(['ENGLISH_TRIAL_SESSION_FEE_USD'])
  })
})
