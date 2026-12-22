import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'
import type { LegalStatus } from '../types'

const legal: LegalStatus = {
  version: '1.3',
  effectiveOn: '2027-01-20',
  documents: {
    termsOfService: { version: '1.3', effectiveOn: '2027-01-20', url: 'https://push.devcyjoon.tech/terms/1.3' },
    privacyPolicy: { version: '1.3', effectiveOn: '2027-01-20', url: 'https://push.devcyjoon.tech/privacy/1.3' },
    privacyConsent: { version: '1.3', effectiveOn: '2027-01-20', url: 'https://push.devcyjoon.tech/privacy-consent/1.3' },
    marketingConsent: { version: '1.3', effectiveOn: '2027-01-20', url: 'https://push.devcyjoon.tech/marketing-consent/1.3' },
    paidTerms: { version: '1.3', effectiveOn: '2027-01-20', url: 'https://push.devcyjoon.tech/paid-terms/1.3' },
  },
  previous: null,
}

describe('legal', () => {
  it('reads the published legal version', async () => {
    const fetch = vi.fn(async (_input: RequestInfo | URL) => new Response(JSON.stringify({ data: legal }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const api = createApi(createClient({ baseUrl: 'http://x/api/v1', getToken: () => null, fetch, uuid: () => 'k' }))

    await expect(api.legal()).resolves.toEqual(legal)
    const request = fetch.mock.calls[0][0] as Request
    expect(request.url).toBe('http://x/api/v1/legal')
    expect(request.method).toBe('GET')
  })
})