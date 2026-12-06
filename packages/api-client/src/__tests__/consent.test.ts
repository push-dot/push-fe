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

const SENT_PLUS_30 = '2027-01-05'
const AT = new Date(`${SENT_PLUS_30}T00:00:00+09:00`)
const BEFORE = new Date(AT.getTime() - 1)
const LATER = new Date('2030-01-01T00:00:00Z')

describe('needsTerms', () => {
  it('asks again until all three required terms are stored', () => {
    expect(needsTerms({})).toBe(true)
    expect(needsTerms({ terms: terms({ privacyAt: null }) })).toBe(true)
    expect(needsTerms({ terms: terms({ age14At: null }) })).toBe(true)
  })

  it('lets an account with the required terms through, marketing or not', () => {
    expect(needsTerms({ terms: terms() })).toBe(false)
  })

  it('keeps 1.0 valid while the 1.1 documents ship before the notice goes out', () => {
    expect(LEGAL_PREVIOUS_VERSION).toBe('1.0')
    expect(LEGAL_VERSION).toBe('1.1')
    expect(LEGAL_EFFECTIVE_DATE).toBeNull()
    expect(versionInForce(LATER)).toBe('1.0')
    expect(needsTerms({ terms: terms({ version: '1.0' }) })).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.0' }) }, LATER)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, LATER)).toBe(false)
  })

  it('keeps the previous version valid until the effective date at midnight Korea time, then asks for the new one', () => {
    expect(versionInForce(BEFORE, SENT_PLUS_30)).toBe('1.0')
    expect(versionInForce(AT, SENT_PLUS_30)).toBe('1.1')
    expect(needsTerms({ terms: terms({ version: '1.0' }) }, BEFORE, SENT_PLUS_30)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.0' }) }, AT, SENT_PLUS_30)).toBe(true)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, BEFORE, SENT_PLUS_30)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, AT, SENT_PLUS_30)).toBe(false)
  })

  it('never sends a newer agreement back, so builds on different versions do not bounce each other', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '1.2' }) }, now, SENT_PLUS_30)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '2.0' }) }, now, SENT_PLUS_30)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '1.10' }) }, now, SENT_PLUS_30)).toBe(false)
    }
  })

  it('asks again for a stored version that is missing or not a dotted number', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '2026-10-29' }) }, now, SENT_PLUS_30)).toBe(true)
      expect(needsTerms({ terms: terms({ version: null }) }, now, SENT_PLUS_30)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '' }) }, now, SENT_PLUS_30)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '0.9' }) }, now, SENT_PLUS_30)).toBe(true)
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
