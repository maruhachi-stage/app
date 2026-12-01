import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { z } from 'zod'
import { AppError, type ErrorCodeKey } from '#domain/errors/appError.js'
import { errorResponse } from '#presentation/response.js'
import type { AppEnv } from '#types.js'
import { errorHandler } from './errorHandler.js'

async function rejectWith(error: Error) {
  const app = new Hono<AppEnv>()
  app.onError(errorHandler)
  app.get('/', (c) => {
    c.set('requestId', 'test-request')
    throw error
  })
  const response = await app.request('/')
  return { status: response.status, body: await response.json() }
}

const meta = { requestId: 'test-request' }

describe('errorHandler', () => {
  it('restricts outgoing codes to the public contract', () => {
    expectTypeOf(errorResponse).parameter(0).toEqualTypeOf<ErrorCodeKey>()
  })

  it.each([
    ['REQUEST_ERROR', 400],
    ['CONFLICT', 409],
    ['SCHEDULE_OVERLAP', 409],
    ['SCHEDULE_HAS_RESERVATIONS', 409],
    ['ROLE_IN_USE', 409],
    ['PRODUCT_IN_USE', 409],
    ['INSUFFICIENT_STOCK', 409],
    ['SEAT_BLOCKED', 409],
    ['IMAGE_TOO_LARGE', 413],
    ['UNSUPPORTED_MEDIA_TYPE', 415],
    ['RATE_LIMITED', 429],
    ['OTP_RESEND_COOLDOWN', 429],
    ['SEAT_ALREADY_RESERVED', 409],
    ['SEAT_LAYOUT_VERSION_MISMATCH', 409],
    ['FORBIDDEN', 403],
    ['CANCELLATION_NOT_ALLOWED', 422],
    ['ALREADY_CANCELLED', 422],
  ] as const)('returns the status and details for %s', async (code, status) => {
    const details = { field: 'id' }
    expect(await rejectWith(new AppError(code, 'rejected', details))).toEqual({
      status,
      body: { error: { code, message: 'rejected', details }, meta },
    })
  })

  it.each([
    [403, 'FORBIDDEN'],
    [405, 'REQUEST_ERROR'],
  ] as const)('preserves HTTPException status %i', async (status, code) => {
    expect(await rejectWith(new HTTPException(status))).toEqual({
      status,
      body: { error: { code, message: 'Request rejected' }, meta },
    })
  })

  it('returns the field and reason for invalid input', async () => {
    const result = z.object({ name: z.string('Expected a name') }).safeParse({})
    expect(await rejectWith(result.error!)).toEqual({
      status: 400,
      body: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request parameters',
          details: [{ field: 'name', reason: 'Expected a name' }],
        },
        meta,
      },
    })
  })

  it('omits internal failure details', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect(await rejectWith(new Error('private detail'))).toEqual({
        status: 500,
        body: {
          error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred' },
          meta,
        },
      })
    } finally {
      log.mockRestore()
    }
  })
})
