import { and, asc, eq, gt, inArray, isNull, lte, ne, or } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import type { Database } from '#infrastructure/database/database.js'
import { isUniqueConstraintViolation } from '#infrastructure/database/sqlite-error.js'
import {
  images,
  reservationSeats,
  reservations,
  performances,
  stages,
  screens,
  seatLayouts,
  seats,
} from '#infrastructure/database/schema.js'
import { AppError } from '#domain/errors/appError.js'
import { apiStageType } from './stage-columns.js'
import type {
  ReservationRepository,
  ReservationDetail,
} from '#domain/interfaces/repositories/reservation-repository.js'
import type {
  BookingType,
  Reservation,
  SeatLayout,
  SeatPosition,
  TicketType,
} from '#domain/entities/reservation.js'

const ticketPrices: Record<TicketType, number> = {
  general: 1800,
  university: 1600,
  highschool: 1400,
  child: 1000,
}

/**
 * Seat rows are protected by a unique index, so a concurrent hold surfaces as a
 * constraint violation that the API reports as a seat conflict.
 */
function toSeatError(err: unknown): Error {
  if (isUniqueConstraintViolation(err)) {
    return new AppError('SEAT_ALREADY_RESERVED', 'One or more seats are already reserved or held')
  }
  return err instanceof Error ? err : new Error(String(err))
}

export class DrizzleReservationRepository implements ReservationRepository {
  constructor(private readonly db: Database) {}

  async findPublicSchedule(id: number) {
    const [row] = await this.db
      .select({
        screenId: performances.screenId,
        title: stages.title,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        screenName: screens.name,
      })
      .from(performances)
      .innerJoin(stages, eq(stages.id, performances.stageId))
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .where(and(eq(performances.id, id), eq(performances.isPublic, true)))
    return row
      ? {
          screenId: row.screenId,
          title: row.title,
          startsAt: row.startsAt,
          endsAt: row.endsAt,
          screenName: row.screenName,
        }
      : null
  }

  async findLayout(screenId: number): Promise<SeatLayout | null> {
    const [row] = await this.db
      .select({
        id: seatLayouts.id,
        layoutVersion: seatLayouts.layoutVersion,
        backgroundImageUrl: images.storageKey,
        aspectRatioWidth: seatLayouts.aspectRatioWidth,
        aspectRatioHeight: seatLayouts.aspectRatioHeight,
      })
      .from(seatLayouts)
      .leftJoin(images, eq(images.id, seatLayouts.backgroundImageId))
      .where(eq(seatLayouts.screenId, screenId))
    return row
      ? {
          id: row.id,
          version: row.layoutVersion,
          backgroundImageUrl: row.backgroundImageUrl,
          aspectRatioWidth: row.aspectRatioWidth,
          aspectRatioHeight: row.aspectRatioHeight,
        }
      : null
  }

  async findSeats(scheduleId: number, screenId: number): Promise<SeatPosition[]> {
    const now = new Date()
    const rows = await this.db
      .select({
        seatId: seats.id,
        row: seats.rowLabel,
        col: seats.colNo,
        topPct: seats.positionTopPct,
        leftPct: seats.positionLeftPct,
        widthPct: seats.seatWidthPct,
        heightPct: seats.seatHeightPct,
        hitRadiusPct: seats.hitRadiusPct,
        reservationStatus: reservations.status,
      })
      .from(seats)
      .leftJoin(
        reservationSeats,
        and(
          eq(reservationSeats.performanceId, scheduleId),
          eq(reservationSeats.seatId, seats.id),
          isNull(reservationSeats.releasedAt),
        ),
      )
      .leftJoin(
        reservations,
        and(
          eq(reservations.id, reservationSeats.reservationId),
          or(
            eq(reservations.status, 'confirmed'),
            and(eq(reservations.status, 'pending'), gt(reservations.expiresAt, now)),
          ),
        ),
      )
      .innerJoin(seatLayouts, eq(seatLayouts.id, seats.seatLayoutId))
      .where(eq(seatLayouts.screenId, screenId))
      .orderBy(asc(seats.rowLabel), asc(seats.colNo))
    return rows.map((row) => ({
      seatId: row.seatId,
      row: row.row,
      col: row.col,
      topPct: Number(row.topPct),
      leftPct: Number(row.leftPct),
      widthPct: Number(row.widthPct),
      heightPct: Number(row.heightPct),
      hitRadiusPct: row.hitRadiusPct == null ? null : Number(row.hitRadiusPct),
      status:
        row.reservationStatus === 'confirmed'
          ? 'reserved'
          : row.reservationStatus === 'pending'
            ? 'held'
            : 'available',
    }))
  }

  async findSeatsInScreen(ids: number[], screenId: number) {
    if (!ids.length) return new Map<number, { row: string; col: number }>()
    const rows = await this.db
      .select({ id: seats.id, row: seats.rowLabel, col: seats.colNo })
      .from(seats)
      .innerJoin(seatLayouts, eq(seatLayouts.id, seats.seatLayoutId))
      .where(and(inArray(seats.id, ids), eq(seatLayouts.screenId, screenId)))
    return new Map(rows.map((row) => [row.id, { row: row.row, col: row.col }]))
  }

  async reservationCodeExists(code: string) {
    const [row] = await this.db
      .select({ id: reservations.id })
      .from(reservations)
      .where(eq(reservations.reservationCode, code))
      .limit(1)
    return Boolean(row)
  }

  async findDetail(code: string): Promise<ReservationDetail | null> {
    const [row] = await this.db
      .select({
        id: reservations.id,
        reservationCode: reservations.reservationCode,
        status: reservations.status,
        bookingType: reservations.bookingType,
        customerEmail: reservations.customerEmail,
        totalPrice: reservations.totalPrice,
        screeningTitle: stages.title,
        thumbnailUrl: images.storageKey,
        screeningType: apiStageType,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        screenName: screens.name,
      })
      .from(reservations)
      .innerJoin(performances, eq(performances.id, reservations.performanceId))
      .innerJoin(stages, eq(stages.id, performances.stageId))
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .leftJoin(images, eq(images.id, stages.posterImageId))
      .where(eq(reservations.reservationCode, code))
    if (!row) return null
    const seatRows = await this.db
      .select({
        row: seats.rowLabel,
        col: seats.colNo,
        ticketType: reservationSeats.ticketType,
        price: reservationSeats.price,
      })
      .from(reservationSeats)
      .innerJoin(seats, eq(seats.id, reservationSeats.seatId))
      .where(eq(reservationSeats.reservationId, row.id))
      .orderBy(asc(seats.rowLabel), asc(seats.colNo))
    return {
      reservationCode: row.reservationCode,
      status: row.status,
      bookingType: row.bookingType,
      customerEmail: row.customerEmail ?? '',
      totalPrice: row.totalPrice,
      screeningTitle: row.screeningTitle,
      screeningType: row.screeningType,
      thumbnailUrl: row.thumbnailUrl,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      screenName: row.screenName,
      seats: seatRows,
    }
  }

  async findForCancel(code: string): Promise<Reservation | null> {
    const [row] = await this.db
      .select({
        id: reservations.id,
        reservationCode: reservations.reservationCode,
        memberId: reservations.memberId,
        bookingType: reservations.bookingType,
        customerEmail: reservations.customerEmail,
        status: reservations.status,
        startsAt: performances.startsAt,
      })
      .from(reservations)
      .innerJoin(performances, eq(performances.id, reservations.performanceId))
      .where(eq(reservations.reservationCode, code))
    return row
      ? {
          id: row.id,
          reservationCode: row.reservationCode,
          memberId: row.memberId,
          bookingType: row.bookingType,
          customerEmail: row.customerEmail ?? '',
          status: row.status,
          startsAt: row.startsAt,
        }
      : null
  }

  async cancel(id: number) {
    // The seat rows stay as history. Marking them released frees the seats,
    // because the unique index on (performance_id, seat_id) covers active rows only.
    await this.db.batch([
      this.db.update(reservations).set({ status: 'cancelled' }).where(eq(reservations.id, id)),
      this.db
        .update(reservationSeats)
        .set({ releasedAt: new Date() })
        .where(and(eq(reservationSeats.reservationId, id), isNull(reservationSeats.releasedAt))),
    ])
  }

  async hold(scheduleId: number, ids: number[], expiresAt: Date, code: string): Promise<void> {
    const now = new Date()
    await this.ensureSeatsAvailable(scheduleId, ids, now)

    const inserted = await this.db
      .insert(reservations)
      .values({
        reservationCode: code,
        performanceId: scheduleId,
        status: 'pending',
        expiresAt,
        totalPrice: 0,
      })
      .returning({ id: reservations.id })
      .get()
    if (!inserted) throw new Error('Failed to create reservation hold')

    if (ids.length) {
      try {
        await this.db.insert(reservationSeats).values(
          ids.map((seatId) => ({
            reservationId: inserted.id,
            performanceId: scheduleId,
            seatId,
            ticketType: 'general' as const,
            price: 0,
          })),
        )
      } catch (err) {
        // The hold row is useless without its seats, so it is removed before the
        // unique constraint violation is surfaced to the caller.
        await this.db.delete(reservations).where(eq(reservations.id, inserted.id))
        throw toSeatError(err)
      }
    }
  }

  async finalize(input: {
    reservationCode?: string
    scheduleId: number
    memberId: number | null
    bookingType: BookingType
    customerEmail: string
    tickets: { seatId: number; ticketType: TicketType }[]
    totalPrice: number
    generatedCode: string
  }): Promise<{ reservationId: number; reservationCode: string }> {
    const now = new Date()
    const ids = input.tickets.map((ticket) => ticket.seatId)
    await this.ensureSeatsAvailable(input.scheduleId, ids, now, input.reservationCode)

    const reservationCode = input.reservationCode ?? input.generatedCode
    const seatRows = (reservationId: number) =>
      input.tickets.map((ticket) => ({
        reservationId,
        performanceId: input.scheduleId,
        seatId: ticket.seatId,
        ticketType: ticket.ticketType,
        price: ticketPrices[ticket.ticketType],
      }))

    if (input.reservationCode) {
      const held = await this.db
        .select({ id: reservations.id })
        .from(reservations)
        .where(
          and(
            eq(reservations.reservationCode, input.reservationCode),
            eq(reservations.status, 'pending'),
            eq(reservations.performanceId, input.scheduleId),
            gt(reservations.expiresAt, now),
          ),
        )
        .get()
      if (!held) throw new AppError('NOT_FOUND', 'Valid tentative reservation not found')
      const reservationId = held.id

      // D1 has no interactive transactions, so the confirmation and the seat
      // hand-over are sent as one atomic batch.
      const statements: BatchItem<'sqlite'>[] = [
        this.db
          .update(reservations)
          .set({
            status: 'confirmed',
            expiresAt: null,
            memberId: input.memberId,
            bookingType: input.bookingType,
            customerName: null,
            customerEmail: input.customerEmail,
            totalPrice: input.totalPrice,
          })
          .where(eq(reservations.id, reservationId)),
        // The hold's placeholder rows (price 0) are replaced by the ticketed rows,
        // so they are deleted rather than kept as released history.
        this.db.delete(reservationSeats).where(eq(reservationSeats.reservationId, reservationId)),
      ]
      if (input.tickets.length) {
        statements.push(this.db.insert(reservationSeats).values(seatRows(reservationId)))
      }

      try {
        await this.db.batch(statements as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]])
      } catch (err) {
        throw toSeatError(err)
      }
      return { reservationId, reservationCode }
    }

    const inserted = await this.db
      .insert(reservations)
      .values({
        reservationCode,
        performanceId: input.scheduleId,
        memberId: input.memberId,
        bookingType: input.bookingType,
        customerName: null,
        customerEmail: input.customerEmail,
        totalPrice: input.totalPrice,
      })
      .returning({ id: reservations.id })
      .get()
    if (!inserted) throw new Error('Failed to create reservation')

    if (input.tickets.length) {
      try {
        await this.db.insert(reservationSeats).values(seatRows(inserted.id))
      } catch (err) {
        await this.db.delete(reservations).where(eq(reservations.id, inserted.id))
        throw toSeatError(err)
      }
    }
    return { reservationId: inserted.id, reservationCode }
  }

  /**
   * Marks seat rows left behind by cancelled or expired holds as released, then
   * rejects the request when any of the requested seats is still taken.
   */
  private async ensureSeatsAvailable(
    scheduleId: number,
    ids: number[],
    now: Date,
    excludeReservationCode?: string,
  ): Promise<void> {
    if (ids.length === 0) return

    const inactiveReservations = this.db
      .select({ id: reservations.id })
      .from(reservations)
      .where(
        or(
          eq(reservations.status, 'cancelled'),
          and(eq(reservations.status, 'pending'), lte(reservations.expiresAt, now)),
        ),
      )
    await this.db
      .update(reservationSeats)
      .set({ releasedAt: now })
      .where(
        and(
          eq(reservationSeats.performanceId, scheduleId),
          inArray(reservationSeats.seatId, ids),
          isNull(reservationSeats.releasedAt),
          inArray(reservationSeats.reservationId, inactiveReservations),
        ),
      )

    const conditions = [
      eq(reservationSeats.performanceId, scheduleId),
      inArray(reservationSeats.seatId, ids),
      isNull(reservationSeats.releasedAt),
      or(
        eq(reservations.status, 'confirmed'),
        and(eq(reservations.status, 'pending'), gt(reservations.expiresAt, now)),
      ),
    ]
    if (excludeReservationCode) {
      conditions.push(ne(reservations.reservationCode, excludeReservationCode))
    }

    const occupied = await this.db
      .select({ seatId: reservationSeats.seatId })
      .from(reservationSeats)
      .innerJoin(reservations, eq(reservations.id, reservationSeats.reservationId))
      .where(and(...conditions))
      .all()
    if (occupied.length > 0) {
      throw new AppError('SEAT_ALREADY_RESERVED', 'One or more seats are already reserved or held')
    }
  }
}
