import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import { createDatabase } from '#infrastructure/database/database.js'
import { reservationSeats, reservations } from '#infrastructure/database/schema.js'
import type { Env } from '#types.js'
import { isUniqueConstraintViolation } from './sqlite-error.js'

const db = createDatabase(env as unknown as Env)
const scheduleId = 9001

const seat = (reservationId: number, seatId: number) => ({
  reservationId,
  performanceId: scheduleId,
  seatId,
  ticketType: 'general' as const,
  price: 0,
})

/** Runs the query and returns whatever the driver rejected with. */
const failure = (run: Promise<unknown>): Promise<unknown> =>
  run.then(
    () => null,
    (err) => err,
  )

/** Creates the confirmed reservation the seat rows below belong to. */
async function confirmedReservation(id: number, code: string) {
  await db.insert(reservations).values({
    id,
    reservationCode: code,
    performanceId: scheduleId,
    status: 'confirmed',
    totalPrice: 0,
  })
}

describe('isUniqueConstraintViolation', () => {
  it('recognises the SQLite code of a violated unique index behind the drizzle wrapper', async () => {
    await confirmedReservation(78001, 'PROBESEAT')
    await db.insert(reservationSeats).values(seat(78001, 1))

    const error = await failure(db.insert(reservationSeats).values(seat(78001, 1)))

    expect(error).toBeInstanceOf(Error)
    expect(isUniqueConstraintViolation(error)).toBe(true)
  })

  it('recognises the SQLite code when a batch statement fails', async () => {
    await confirmedReservation(78002, 'PROBEBATCH')
    await db.insert(reservationSeats).values(seat(78002, 2))

    const error = await failure(db.batch([db.insert(reservationSeats).values(seat(78002, 2))]))

    expect(isUniqueConstraintViolation(error)).toBe(true)
  })

  it('leaves failures without a constraint code alone', () => {
    expect(isUniqueConstraintViolation(new Error('network is unreachable'))).toBe(false)
    expect(isUniqueConstraintViolation(new Error('NOT NULL constraint failed: seats.id'))).toBe(
      false,
    )
  })
})
