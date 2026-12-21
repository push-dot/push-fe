import { LEGAL_EFFECTIVE_DATE, LEGAL_PREVIOUS_VERSION, LEGAL_VERSION } from '@push/shared'
import { describe, expect, it } from 'vitest'
import { isAtLeast, needsTerms, versionInForce } from '../consent'
import type { ConsentTerms } from '../types'

const terms = (overrides: Partial<ConsentTerms> = {}): ConsentTerms => ({
  version: LEGAL_VERSION,
  age14At: '2026-10-21T00:00:00.000Z',
  serviceTermsAt: '2026-10-21T00:00:00.000Z',
  privacyAt: '2026-10-21T00:00:00.000Z',
  marketing: false,
  marketingAt: null,
  ...overrides,
})

const RELEASE_DATE = '2027-01-05'
const AT = new Date(`${RELEASE_DATE}T00:00:00+09:00`)
const BEFORE = new Date(AT.getTime() - 1)
const LATER = new Date('2030-01-01T00:00:00Z')
const AT_EFFECTIVE = new Date(`${LEGAL_EFFECTIVE_DATE}T00:00:00+09:00`)
const BEFORE_EFFECTIVE = new Date(AT_EFFECTIVE.getTime() - 1)

describe('needsTerms', () => {
  it('asks again until all three required terms are stored', () => {
    expect(needsTerms({})).toBe(true)
    expect(needsTerms({ terms: terms({ privacyAt: null }) })).toBe(true)
    expect(needsTerms({ terms: terms({ age14At: null }) })).toBe(true)
  })

  it('lets an account with the required terms through, marketing or not', () => {
    expect(needsTerms({ terms: terms() })).toBe(false)
  })

  it('sends a new signup to accept the latest version and lets it through before the effective date', () => {
    expect(LEGAL_VERSION).toBe('1.3')
    expect(needsTerms({}, BEFORE_EFFECTIVE)).toBe(true)
    expect(needsTerms({ terms: terms({ version: LEGAL_VERSION }) }, BEFORE_EFFECTIVE)).toBe(false)
  })

  it('keeps 1.1 valid while the 1.3 documents ship before the release day', () => {
    expect(LEGAL_PREVIOUS_VERSION).toBe('1.1')
    expect(LEGAL_VERSION).toBe('1.3')
    expect(LEGAL_EFFECTIVE_DATE).toBe('2027-01-20')
    expect(versionInForce(LATER)).toBe('1.3')
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, BEFORE)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, LATER)).toBe(true)
    expect(needsTerms({ terms: terms({ version: '1.3' }) }, LATER)).toBe(false)
  })

  it('keeps a 1.1 account valid until the effective date, then asks for 1.3', () => {
    expect(versionInForce(BEFORE_EFFECTIVE)).toBe('1.1')
    expect(versionInForce(AT_EFFECTIVE)).toBe('1.3')
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, BEFORE_EFFECTIVE)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, AT_EFFECTIVE)).toBe(true)
    expect(needsTerms({ terms: terms({ version: '1.3' }) }, BEFORE_EFFECTIVE)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.3' }) }, AT_EFFECTIVE)).toBe(false)
  })

  it('never sends a newer agreement back, so builds on different versions do not bounce each other', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '1.4' }) }, now, RELEASE_DATE)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '2.0' }) }, now, RELEASE_DATE)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '1.10' }) }, now, RELEASE_DATE)).toBe(false)
    }
  })

  it('asks again for a stored version that is missing or not a dotted number', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '2026-10-29' }) }, now, RELEASE_DATE)).toBe(true)
      expect(needsTerms({ terms: terms({ version: null }) }, now, RELEASE_DATE)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '' }) }, now, RELEASE_DATE)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '0.9' }) }, now, RELEASE_DATE)).toBe(true)
    }
  })
})

describe('isAtLeast', () => {
  it('compares dotted versions part by part as numbers', () => {
    expect(isAtLeast('1.0', '1.0')).toBe(true)
    expect(isAtLeast('1', '1.0')).toBe(true)
    expect(isAtLeast('1.10', '1.9')).toBe(true)
    expect(isAtLeast('1.9', '1.10')).toBe(false)
    expect(isAtLeast('1.0.1', '1.1')).toBe(false)
    expect(isAtLeast('v1.1', '1.0')).toBe(false)
  })
})
