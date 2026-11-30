import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'

const verification = {
  email: 'ada@push.co.kr',
  emailDomain: 'push.co.kr',
  companyName: '푸시',
  verifiedAt: '2026-11-29T00:00:00.000Z',
  expiresAt: '2027-11-29T00:00:00.000Z',
  expired: false,
}

const harness = () => {
  const hits: Array<{ method: string; url: string; body: string }> = []
  const fetch = vi.fn(async (input: RequestInfo | URL) => {
    const req = input as Request
    hits.push({ method: req.method, url: req.url, body: await req.clone().text() })
    if (req.method === 'DELETE') return new Response(null, { status: 204 })
    const data = req.url.endsWith('/email')
      ? { cooldownSeconds: 60, expiresAt: '2026-11-29T00:10:00.000Z' }
      : verification
    return new Response(JSON.stringify({ data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  return {
    api: createApi(
      createClient({ baseUrl: 'http://x/api/v1', getToken: () => 't', fetch, uuid: () => 'idem' }),
    ),
    hits,
  }
}

describe('company verification', () => {
  it('sends, verifies, reads and removes on me/company-verification', async () => {
    const { api, hits } = harness()
    expect(await api.me.sendCompanyVerificationEmail('ada@push.co.kr')).toEqual({
      cooldownSeconds: 60,
      expiresAt: '2026-11-29T00:10:00.000Z',
    })
    expect(await api.me.verifyCompany('ada@push.co.kr', '123456')).toEqual(verification)
    expect(await api.me.companyVerification()).toEqual(verification)
    await api.me.removeCompanyVerification()
    expect(hits.map((hit) => `${hit.method} ${hit.url}`)).toEqual([
      'POST http://x/api/v1/me/company-verification/email',
      'POST http://x/api/v1/me/company-verification',
      'GET http://x/api/v1/me/company-verification',
      'DELETE http://x/api/v1/me/company-verification',
    ])
    expect(JSON.parse(hits[1].body)).toEqual({ email: 'ada@push.co.kr', code: '123456' })
  })

  it('patches the badge switch on me/company-verification', async () => {
    const { api, hits } = harness()
    await api.me.setCompanyBadge(false)
    expect(`${hits[0].method} ${hits[0].url}`).toBe('PATCH http://x/api/v1/me/company-verification')
    expect(JSON.parse(hits[0].body)).toEqual({ showBadge: false })
  })
})
