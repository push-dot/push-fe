import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })

describe('patchConsents', () => {
  it('sends each consent choice to PUT me/consents as given', async () => {
    const bodies: unknown[] = []
    const fetch = vi.fn(async (request: RequestInfo | URL) => {
      const req = request as Request
      bodies.push(await req.clone().json())
      expect(req.method).toBe('PUT')
      expect(req.url).toBe('http://x/api/v1/me/consents')
      return json({ data: { referenceData: false, updatedAt: null } })
    })
    const api = createApi(createClient({ baseUrl: 'http://x/api/v1', getToken: () => null, fetch }))
    await api.me.patchConsents({ referenceData: true, referenceDataVersion: '2.0' })
    await api.me.patchConsents({ referenceData: false })
    await api.me.patchConsents({ aiTransfer: true, aiTransferVersion: 'web-employer-1.0' })
    expect(bodies).toEqual([
      { referenceData: true, referenceDataVersion: '2.0' },
      { referenceData: false },
      { aiTransfer: true, aiTransferVersion: 'web-employer-1.0' },
    ])
  })
})