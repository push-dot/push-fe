import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'

describe('conversations.delete', () => {
  it('sends DELETE to the conversation and accepts 204', async () => {
    const hits: { method: string; url: string }[] = []
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const request = input as Request
      hits.push({ method: request.method, url: request.url })
      return new Response(null, { status: 204 })
    })
    const api = createApi(createClient({ baseUrl: 'http://x/api/v1', getToken: () => 't', fetch, uuid: () => 'idem' }))

    await expect(api.conversations.delete('c1')).resolves.toBeUndefined()
    expect(hits).toEqual([{ method: 'DELETE', url: 'http://x/api/v1/conversations/c1' }])
  })
})