import { sql } from 'drizzle-orm'
import { performances, screens } from '#infrastructure/database/schema.js'

/**
 * Remaining seats of the schedule in the outer query, which must join `screens`.
 * Confirmed reservations and unexpired holds both occupy a seat.
 *
 * The subquery names its tables with plain SQL aliases: a Drizzle `alias()`
 * interpolated into a `sql` template renders only the alias name, which leaves
 * the subquery without a FROM table (`no such table: reserved_seats`).
 */
export const remainingSeats = (now: Date) => sql<number>`${screens.totalSeats} - COALESCE((
  SELECT COUNT(*) FROM reservation_seats rs
  JOIN reservations r ON r.id = rs.reservation_id
  WHERE rs.performance_id = ${performances.id}
    AND (r.status = 'confirmed' OR (r.status = 'pending' AND r.expires_at > ${now.getTime()}))
), 0)`
