import { z } from 'zod'
import { cancelReservationRequestSchema } from '#application/dto/reservation-dto.js'

/**
 * Query strings carry no types, and a filter that is not selected is left out of
 * the URL by the clients, so an empty value is treated as "not set".
 */
const optionalQueryString = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional())

const dateQuery = optionalQueryString(
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
)

const statusQuery = optionalQueryString(z.enum(['now_showing', 'coming_soon']))

const positiveId = z.coerce.number().int().positive()

export const movieListQuerySchema = z.object({ date: dateQuery, status: statusQuery })
export type MovieListQuery = z.infer<typeof movieListQuerySchema>

export const movieSchedulesQuerySchema = z.object({ date: dateQuery })
export type MovieSchedulesQuery = z.infer<typeof movieSchedulesQuerySchema>

export const movieIdParamsSchema = z.object({ movieId: positiveId })
export type MovieIdParams = z.infer<typeof movieIdParamsSchema>

export const scheduleIdParamsSchema = z.object({ scheduleId: positiveId })
export type ScheduleIdParams = z.infer<typeof scheduleIdParamsSchema>

export const stageListQuerySchema = z.object({
  date: dateQuery,
  status: statusQuery,
  type: optionalQueryString(z.enum(['stage', 'event'])),
})
export type StageListQuery = z.infer<typeof stageListQuerySchema>

export const stageSchedulesQuerySchema = z.object({ date: dateQuery })
export type StageSchedulesQuery = z.infer<typeof stageSchedulesQuerySchema>

export const stageIdParamsSchema = z.object({ stageId: positiveId })
export type StageIdParams = z.infer<typeof stageIdParamsSchema>

export const screenIdParamsSchema = z.object({ screenId: positiveId })
export type ScreenIdParams = z.infer<typeof screenIdParamsSchema>

export const productListQuerySchema = z.object({
  category: optionalQueryString(z.enum(['goods', 'food', 'drink', 'set'])),
})
export type ProductListQuery = z.infer<typeof productListQuerySchema>

export const productIdParamsSchema = z.object({ productId: z.string().min(1) })
export type ProductIdParams = z.infer<typeof productIdParamsSchema>

/** `limit` is clamped rather than rejected, which is how the sales list always behaved. */
const limitQuery = z.coerce
  .number()
  .default(10)
  .transform((limit) => Math.min(Math.max(Math.trunc(limit), 1), 50))

export const posSaleListQuerySchema = z.object({ limit: limitQuery })
export type PosSaleListQuery = z.infer<typeof posSaleListQuerySchema>

export const staffIdParamsSchema = z.object({ staffId: positiveId })
export type StaffIdParams = z.infer<typeof staffIdParamsSchema>

export const reservationCodeParamsSchema = z.object({
  reservationCode: z
    .string()
    .regex(/^[A-Za-z0-9]{8,12}$/, 'Invalid reservation code format')
    .transform((code) => code.toUpperCase()),
})
export type ReservationCodeParams = z.infer<typeof reservationCodeParamsSchema>

/**
 * Only a guest cancellation sends this body. Whether it is required depends on the
 * session, which a request schema cannot see, so an absent body is left to the
 * controller and the email format is still enforced here when it is sent.
 */
export const cancelReservationBodySchema = cancelReservationRequestSchema.partial()
export type CancelReservationBody = z.infer<typeof cancelReservationBodySchema>
