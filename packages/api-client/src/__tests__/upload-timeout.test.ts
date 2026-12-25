import { afterEach, describe, expect, it, vi } from 'vitest'

import { createClient } from '../client'

const waiting = (form?: FormData) => {
  const client = createClient({ baseUrl: 'http://x/api/v1', getToken: () => null, fetch: () => new Promise<Response>(() => {}) })
  const state = { ended: '' }
  client.post('uploads/images', form ? { form } : { body: {} }).catch((error: { code: string }) => {
    state.ended = error.code
  })
  return state
}

describe('time limits', () => {
  afterEach(() => vi.useRealTimers())

  it('gives a file upload 120 seconds and every other request 30', async () => {
    vi.useFakeTimers()
    const upload = waiting(new FormData())
    const json = waiting()
    await vi.advanceTimersByTimeAsync(30_001)
    expect(json.ended).toBe('TIMEOUT')
    expect(upload.ended).toBe('')
    await vi.advanceTimersByTimeAsync(90_000)
    expect(upload.ended).toBe('TIMEOUT')
  })
})
