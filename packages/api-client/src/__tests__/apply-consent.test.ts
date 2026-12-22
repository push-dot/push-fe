import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('postings.apply consent', () => {
  it('sends companyConsent only when one is given', async () => {
    const bodies: unknown[] = []
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const request = input as Request
      bodies.push(await request.clone().json())
      return json(200, { data: {} })
    })
    const api = createApi(createClient({ baseUrl: 'http://x/api/v1', getToken: () => 't', fetch, uuid: () => 'idem' }))

    await api.postings.apply('p1', ['d1'])
    await api.postings.apply('p1', [], [], { agreed: true, version: '1.0' })

    expect(bodies).toEqual([
      { documentIds: ['d1'], sourceIds: [] },
      { documentIds: [], sourceIds: [], companyConsent: { agreed: true, version: '1.0' } },
    ])
  })
})