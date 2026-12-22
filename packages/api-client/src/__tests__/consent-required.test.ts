import { describe, expect, it } from 'vitest'
import { ApiError, isConsentRequired } from '../index'

describe('isConsentRequired', () => {
  it('matches only 403 CONSENT_REQUIRED', () => {
    expect(isConsentRequired(new ApiError('consent', 'CONSENT_REQUIRED', 403))).toBe(true)
    expect(isConsentRequired(new ApiError('other', 'FORBIDDEN', 403))).toBe(false)
    expect(isConsentRequired(new ApiError('consent', 'CONSENT_REQUIRED', 409))).toBe(false)
    expect(isConsentRequired(new Error('CONSENT_REQUIRED'))).toBe(false)
    expect(isConsentRequired(null)).toBe(false)
  })
})
