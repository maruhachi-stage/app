import { SELF } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'

const ORIGIN = 'http://localhost:3030'

type ErrorBody = { error: { code: string; message: string; details?: unknown } }

function post(path: string, body?: unknown) {
  return SELF.fetch(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ORIGIN },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

describe('route validation', () => {
  it('accepts an unset query filter and rejects a malformed one', async () => {
    const empty = await SELF.fetch(`${ORIGIN}/api/movies?date=&status=`)
    expect(empty.status).toBe(200)

    const valid = await SELF.fetch(`${ORIGIN}/api/movies?date=2027-01-02&status=now_showing`)
    expect(valid.status).toBe(200)

    const malformed = await SELF.fetch(`${ORIGIN}/api/movies?date=2027/01/02`)
    expect(malformed.status).toBe(400)
    expect(((await malformed.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR')
  })

  it('validates path parameters against the route schema', async () => {
    const found = await SELF.fetch(`${ORIGIN}/api/movies/1`)
    expect(found.status).toBe(200)

    const notAnId = await SELF.fetch(`${ORIGIN}/api/movies/not-a-movie`)
    expect(notAnId.status).toBe(400)
    expect(((await notAnId.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR')
  })

  it('validates the enum filters of the stage and product lists', async () => {
    const stages = await SELF.fetch(`${ORIGIN}/api/stages?type=event`)
    expect(stages.status).toBe(200)

    const badStage = await SELF.fetch(`${ORIGIN}/api/stages?type=concert`)
    expect(badStage.status).toBe(400)

    const products = await SELF.fetch(`${ORIGIN}/api/products?category=goods`)
    expect(products.status).toBe(200)

    const badProduct = await SELF.fetch(`${ORIGIN}/api/products?category=bogus`)
    expect(badProduct.status).toBe(400)
  })

  it('answers VALIDATION_ERROR for a body it cannot parse', async () => {
    const res = await SELF.fetch(`${ORIGIN}/api/auth/otp/send`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: ORIGIN },
      body: '{not json',
    })
    expect(res.status).toBe(400)
    const body = (await res.json()) as ErrorBody
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.message).toBe('Invalid JSON body')
  })

  it('reports the fields a body failed on', async () => {
    const res = await post('/api/reservations/hold', { scheduleId: 9001, seatIds: [] })
    expect(res.status).toBe(400)
    const body = (await res.json()) as ErrorBody
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.details).toContainEqual({ field: 'seatIds', reason: expect.any(String) })
  })

  it('requires the email of a guest cancellation but accepts an absent body otherwise', async () => {
    const res = await post('/api/reservations/ZZZZZZZZ/cancel')
    expect(res.status).toBe(400)
    expect(((await res.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR')

    const unauthenticated = await post('/api/auth/logout')
    expect(unauthenticated.status).toBe(401)
  })
})
