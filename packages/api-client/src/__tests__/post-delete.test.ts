import { describe, expect, it, vi } from 'vitest'
import { createClient } from '../client'
import { createApi } from '../endpoints'

describe('posts.delete and posts.deleteComment', () => {
  it('sends DELETE to the post or the comment and accepts 204', async () => {
    const hits: { method: string; url: string }[] = []
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const request = input as Request
      hits.push({ method: request.method, url: request.url })
      return new Response(null, { status: 204 })
    })
    const api = createApi(createClient({ baseUrl: 'http://x/api/v1', getToken: () => 't', fetch, uuid: () => 'idem' }))

    await expect(api.posts.delete('p1')).resolves.toBeUndefined()
    await expect(api.posts.deleteComment('p1', 'c1')).resolves.toBeUndefined()
    expect(hits).toEqual([
      { method: 'DELETE', url: 'http://x/api/v1/posts/p1' },
      { method: 'DELETE', url: 'http://x/api/v1/posts/p1/comments/c1' },
    ])
  })
})
