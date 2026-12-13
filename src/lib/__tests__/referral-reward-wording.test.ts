import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * GGW-53: the referral reward is one free one-hour session for the referring
 * family's child once the referred family enrolls. Parent- and staff-facing
 * referral copy must not promise a credit or a three-month wait.
 * Internal field names (creditDueDate, CREDIT_DUE_DATE, creditAmount) are allowed.
 */
const REFERRAL_COPY_FILES = [
  'src/app/[locale]/referral/page.tsx',
  'src/components/referrals/ReferralForm.tsx',
  'src/app/api/referrals/route.ts',
  'src/lib/brevoReferral.ts',
]

const BLOCKED = /credit is applied|credit applies|credits have no cash value|referral credit|apply(ing)? (the )?credit|credit[- ]review|credit schedule|three-month commitment|three completed months|expected credit/i

function read(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

describe('referral reward wording (GGW-53)', () => {
  test.each(REFERRAL_COPY_FILES)('%s does not promise a credit or a three-month wait', (path) => {
    expect(read(path)).not.toMatch(BLOCKED)
  })

  test.each([
    'src/app/[locale]/referral/page.tsx',
    'src/components/referrals/ReferralForm.tsx',
    'src/app/api/referrals/route.ts',
  ])('%s describes the one free one-hour session', (path) => {
    expect(read(path)).toMatch(/one free one-hour one-on-one session/)
  })
})
