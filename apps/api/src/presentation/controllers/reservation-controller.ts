import type { Context } from 'hono'
import type {
  CancelReservationBody,
  ReservationCodeParams,
  ScheduleIdParams,
} from '#presentation/openapi/route-schemas.js'
import type {
  CreateReservationRequestDTO,
  HoldRequestDTO,
  QuoteRequestDTO,
} from '#application/dto/reservation-dto.js'
import type { ReservationService } from '#application/services/reservation-service.js'
import { ReservationError } from '#domain/errors/reservation-error.js'
import { AppError } from '#lib/errors.js'
import { getQrCodeUrl, imageUrl, maskEmail, toJstString } from '#lib/format.js'
import { TICKET_LABELS, TICKET_PRICES } from '#lib/constants.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import { successResponse } from '#presentation/response.js'
import type { AppEnv } from '#types.js'

export class ReservationController {
  constructor(
    private readonly service: ReservationService,
    private readonly rateLimit: (key: string, max: number, windowMs: number) => boolean,
  ) {}
  quote = async (c: RouteContext<{ json: QuoteRequestDTO }>) => {
    return c.json(
      successResponse(this.service.quote(c.req.valid('json').ticketCounts), c.get('requestId')),
    )
  }
  seats = async (c: RouteContext<{ param: ScheduleIdParams }>) => {
    return c.json(
      successResponse(
        await this.call(() => this.service.seatMap(c.req.valid('param').scheduleId)),
        c.get('requestId'),
      ),
    )
  }
  hold = async (c: RouteContext<{ json: HoldRequestDTO }>) => {
    const session = c.get('session'),
      ip = c.req.header('x-forwarded-for') ?? c.req.header('x-real-ip') ?? 'unknown'
    if (!this.rateLimit(session ? `hold:member:${session.memberId}` : `hold:ip:${ip}`, 10, 60000))
      throw new AppError('RESERVATION_LIMIT_EXCEEDED', 'Too many seat hold attempts')
    const input = c.req.valid('json')
    const result = await this.call(() => this.service.hold(input.scheduleId, input.seatIds))
    return c.json(
      successResponse(
        { reservationCode: result.reservationCode, expiresAt: result.expiresAt.toISOString() },
        c.get('requestId'),
      ),
      201,
    )
  }
  create = async (c: RouteContext<{ json: CreateReservationRequestDTO }>) => {
    const session = c.get('session'),
      ip = c.req.header('x-forwarded-for') ?? c.req.header('x-real-ip') ?? 'unknown'
    if (!this.rateLimit(session ? `res:member:${session.memberId}` : `res:ip:${ip}`, 20, 300000))
      throw new AppError('RESERVATION_LIMIT_EXCEEDED', 'Too many reservation attempts')
    const input = c.req.valid('json')
    const result = await this.call(() => this.service.create(input, session?.memberId ?? null))
    const qrCodeUrl = getQrCodeUrl(result.reservationCode)
    const seatList = input.tickets
      .map((ticket) => {
        const seat = result.seats.get(ticket.seatId)
        return `  ${seat?.row ?? '?'}-${seat?.col ?? '?'}  ${TICKET_LABELS[ticket.ticketType]}  ${TICKET_PRICES[ticket.ticketType].toLocaleString()}`
      })
      .join('\n')
    c.get('container')
      .emailSender.sendReservation({
        to: input.customer.email,
        reservationCode: result.reservationCode,
        movieTitle: result.schedule.title,
        startsAtJst: toJstString(new Date(result.schedule.startsAt)),
        endsAtJst: toJstString(new Date(result.schedule.endsAt)),
        screenName: result.schedule.screenName,
        seatList,
        totalPrice: result.totalPrice,
        qrCodeUrl,
        reservationDetailUrl: `${this.siteOrigin(c)}/reservations/r/${result.reservationCode}`,
      })
      .catch((err) => console.error('[EMAIL]', err))
    return c.json(
      successResponse(
        {
          reservationId: result.reservationId,
          reservationCode: result.reservationCode,
          totalPrice: result.totalPrice,
          qrCodeUrl,
        },
        c.get('requestId'),
      ),
      201,
    )
  }
  get = async (c: RouteContext<{ param: ReservationCodeParams }>) => {
    const r = await this.call(() => this.service.detail(c.req.valid('param').reservationCode))
    return c.json(
      successResponse(
        {
          reservationCode: r.reservationCode,
          status: r.status,
          bookingType: r.bookingType,
          canCancel: r.canCancel,
          movie: {
            title: r.screeningTitle,
            thumbnailUrl: imageUrl(r.thumbnailUrl),
            type: r.screeningType,
          },
          schedule: { startsAt: r.startsAt, endsAt: r.endsAt, screenName: r.screenName },
          seats: r.seats,
          totalPrice: r.totalPrice,
          customer: { maskedEmail: maskEmail(r.customerEmail) },
          qrCodeUrl: r.status === 'confirmed' ? getQrCodeUrl(r.reservationCode) : null,
        },
        c.get('requestId'),
      ),
    )
  }
  cancel = async (
    c: RouteContext<{ param: ReservationCodeParams; json: CancelReservationBody }>,
  ) => {
    const session = c.get('session')
    const email = c.req.valid('json').email
    // A guest cancellation is identified by the email of the booking; a member
    // one by the session, so the body decides nothing there and may be absent.
    if (!session && !email) throw new AppError('VALIDATION_ERROR', 'email is required')
    const r = await this.call(() =>
      this.service.cancel(c.req.valid('param').reservationCode, session?.memberId ?? null, email),
    )
    return c.json(successResponse(r, c.get('requestId')))
  }
  /**
   * Origin of the browser that sent the request. The Pages function forwards
   * the original host and browsers send `Origin` on POST, so the emailed link
   * follows the current deployment without a BASE_URL setting.
   */
  private siteOrigin(c: Context<AppEnv>): string {
    const origin = c.req.header('origin')
    if (origin) return origin.replace(/\/+$/, '')
    const host = c.req.header('x-forwarded-host')
    if (host) return `${c.req.header('x-forwarded-proto') ?? 'https'}://${host}`
    return new URL(c.req.url).origin
  }
  private async call<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn()
    } catch (error) {
      if (error instanceof ReservationError) throw new AppError(error.code, error.message)
      throw error
    }
  }
}
