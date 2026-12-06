import { LEGAL_EFFECTIVE_DATE, LEGAL_PREVIOUS_VERSION, LEGAL_VERSION } from '@push/shared'

import type { Consent } from './types'

const DOTTED = /^\d+(\.\d+)*$/

const parts = (version: string) => version.split('.').map(Number)

// Numeric, part by part: 1.10 is above 1.9. A stored value that is not dotted numbers (an old date version) never counts.
export const isAtLeast = (version: string | null | undefined, floor: string) => {
  if (!version || !DOTTED.test(version)) return false
  const [have, want] = [parts(version), parts(floor)]
  for (let index = 0; index < Math.max(have.length, want.length); index += 1) {
    const diff = (have[index] ?? 0) - (want[index] ?? 0)
    if (diff !== 0) return diff > 0
  }
  return true
}

// The new text takes effect at midnight Korea time on its date. With no date yet (the notice has not gone out), the previous version stays in force.
export const versionInForce = (now: Date = new Date(), effectiveDate: string | null = LEGAL_EFFECTIVE_DATE) =>
  effectiveDate && now >= new Date(`${effectiveDate}T00:00:00+09:00`) ? LEGAL_VERSION : LEGAL_PREVIOUS_VERSION

// Sign-up terms are stored apart from account creation, so every login checks them (the app and the web share this).
// A version older than the one in force sends the account back to consent; a newer one, agreed in a newer build, passes.
export const needsTerms = (consent: Pick<Consent, 'terms'>, now: Date = new Date(), effectiveDate: string | null = LEGAL_EFFECTIVE_DATE) =>
  !consent.terms?.age14At || !consent.terms.serviceTermsAt || !consent.terms.privacyAt || !isAtLeast(consent.terms.version, versionInForce(now, effectiveDate))
