import { desc, eq } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { reservations, performances, screens, stages } from '#infrastructure/database/schema.js'
import type { MemberReservation } from '#domain/entities/member-reservation.js'
import type { MemberReservationRepository } from '#domain/interfaces/repositories/member-reservation-repository.js'
import { imageUrl } from '#lib/format.js'
import { stagePoster } from './stage-columns.js'

export class DrizzleMemberReservationRepository implements MemberReservationRepository {
  constructor(private readonly db: Database) {}

  async findByMemberId(memberId: number): Promise<MemberReservation[]> {
    const rows = await this.db
      .select({
        reservationCode: reservations.reservationCode,
        status: reservations.status,
        totalPrice: reservations.totalPrice,
        createdAt: reservations.createdAt,
        title: stages.title,
        thumbnailUrl: stagePoster,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        screenName: screens.name,
      })
      .from(reservations)
      .innerJoin(performances, eq(performances.id, reservations.performanceId))
      .innerJoin(stages, eq(stages.id, performances.stageId))
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .where(eq(reservations.memberId, memberId))
      .orderBy(desc(reservations.createdAt))

    return rows.map((row) => ({
      reservationCode: row.reservationCode,
      status: row.status,
      totalPrice: row.totalPrice,
      createdAt: row.createdAt,
      movieTitle: row.title,
      thumbnailUrl: imageUrl(row.thumbnailUrl),
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      screenName: row.screenName,
    }))
  }
}
