import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import { createDatabase } from '#infrastructure/database/database.js'
import { DrizzleReservationRepository } from './drizzle-reservation-repository.js'

// test/workers/setup.ts がスクリーン 1 に公演回 9001 を入れている
const performanceId = 9001
const screenId = 1
const repository = () => new DrizzleReservationRepository(createDatabase(env as { DB: D1Database }))

const seatStatus = async (seatId: number) =>
  (await repository().findSeats(performanceId, screenId)).find((seat) => seat.seatId === seatId)
    ?.status

describe('DrizzleReservationRepository', () => {
  it('キャンセルしても座席の履歴は残し、同じ席を予約し直せる', async () => {
    const seatId = 11
    const { reservationId, reservationCode } = await repository().finalize({
      scheduleId: performanceId,
      memberId: null,
      bookingType: 'guest',
      customerEmail: 'guest@example.com',
      tickets: [{ seatId, ticketType: 'general' }],
      totalPrice: 1800,
      generatedCode: 'HISTORY1',
    })
    expect(await seatStatus(seatId)).toBe('reserved')

    await repository().cancel(reservationId)

    const detail = await repository().findDetail(reservationCode)
    expect(detail?.status).toBe('cancelled')
    expect(detail?.seats).toHaveLength(1)
    expect(await seatStatus(seatId)).toBe('available')

    await repository().hold(performanceId, [seatId], new Date(Date.now() + 60_000), 'HISTORY2')
    expect(await seatStatus(seatId)).toBe('held')
  })

  it('期限切れの仮押さえの席は、次の予約で手放した扱いになる', async () => {
    const seatId = 12
    await repository().hold(performanceId, [seatId], new Date(Date.now() - 1_000), 'EXPIRED1')
    expect(await seatStatus(seatId)).toBe('available')

    await repository().hold(performanceId, [seatId], new Date(Date.now() + 60_000), 'EXPIRED2')
    expect(await seatStatus(seatId)).toBe('held')
  })

  it('占有中の席は重ねて押さえられない', async () => {
    const seatId = 13
    await repository().hold(performanceId, [seatId], new Date(Date.now() + 60_000), 'TAKEN001')
    await expect(
      repository().hold(performanceId, [seatId], new Date(Date.now() + 60_000), 'TAKEN002'),
    ).rejects.toMatchObject({ code: 'SEAT_ALREADY_RESERVED' })
  })
})
