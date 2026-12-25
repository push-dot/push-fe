import { describe, expect, it } from 'vitest'
import { createClient } from '../client'

const failing = (body: unknown) =>
  createClient({
    baseUrl: 'https://api.test/v1',
    getToken: () => null,
    fetch: async () => new Response(JSON.stringify(body), { status: 409, headers: { 'content-type': 'application/json' } }),
  }).get('x')

describe('ApiError userMessage', () => {
  it('keeps the server sentence next to the unchanged message', async () => {
    await expect(failing({ error: { code: 'CONFLICT', message: 'resource was modified', userMessage: '다른 변경과 겹쳤어요.' } })).rejects.toMatchObject({
      message: 'resource was modified',
      code: 'CONFLICT',
      status: 409,
      userMessage: '다른 변경과 겹쳤어요.',
    })
  })

  it('is absent when the server sends none', async () => {
    await expect(failing({ error: { code: 'CONFLICT', message: 'resource was modified' } })).rejects.toHaveProperty('userMessage', undefined)
  })
})
