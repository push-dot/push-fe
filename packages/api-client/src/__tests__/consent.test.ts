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

const AT = new Date(`${LEGAL_EFFECTIVE_DATE}T00:00:00+09:00`)
const BEFORE = new Date(AT.getTime() - 1)

describe('needsTerms', () => {
  it('asks again until all three required terms are stored', () => {
    expect(needsTerms({})).toBe(true)
    expect(needsTerms({ terms: terms({ privacyAt: null }) })).toBe(true)
    expect(needsTerms({ terms: terms({ age14At: null }) })).toBe(true)
  })

  it('lets an account with the required terms through, marketing or not', () => {
    expect(needsTerms({ terms: terms() })).toBe(false)
  })

  it('keeps the previous version valid until the effective date at midnight Korea time, then asks for the new one', () => {
    expect(LEGAL_PREVIOUS_VERSION).toBe('1.0')
    expect(LEGAL_VERSION).toBe('1.1')
    expect(versionInForce(BEFORE)).toBe('1.0')
    expect(versionInForce(AT)).toBe('1.1')
    expect(needsTerms({ terms: terms({ version: '1.0' }) }, BEFORE)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.0' }) }, AT)).toBe(true)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, BEFORE)).toBe(false)
    expect(needsTerms({ terms: terms({ version: '1.1' }) }, AT)).toBe(false)
  })

  it('never sends a newer agreement back, so builds on different versions do not bounce each other', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '1.2' }) }, now)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '2.0' }) }, now)).toBe(false)
      expect(needsTerms({ terms: terms({ version: '1.10' }) }, now)).toBe(false)
    }
  })

  it('asks again for a stored version that is missing or not a dotted number', () => {
    for (const now of [BEFORE, AT]) {
      expect(needsTerms({ terms: terms({ version: '2026-10-29' }) }, now)).toBe(true)
      expect(needsTerms({ terms: terms({ version: null }) }, now)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '' }) }, now)).toBe(true)
      expect(needsTerms({ terms: terms({ version: '0.9' }) }, now)).toBe(true)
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
