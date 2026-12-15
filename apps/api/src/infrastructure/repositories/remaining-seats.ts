import { sql } from 'drizzle-orm'
import { performances, screens } from '#infrastructure/database/schema.js'

/**
 * Seat count of the screen in the outer query, which must join `screens`.
 * The count comes from the seats of the screen's layout instead of a stored total.
 *
 * The subqueries name their tables with plain SQL aliases: a Drizzle `alias()`
 * interpolated into a `sql` template renders only the alias name, which leaves
 * the subquery without a FROM table.
 */
export const screenTotalSeats = sql<number>`(
  SELECT COUNT(*) FROM seats s
  JOIN seat_layouts sl ON sl.id = s.seat_layout_id
  WHERE sl.screen_id = ${screens.id}
)`

/**
 * Remaining seats of the performance in the outer query, which must join `screens`.
 * Seat rows that are not released and belong to a confirmed reservation or an
 * unexpired hold occupy a seat.
 */
export const remainingSeats = (now: Date) => sql<number>`${screenTotalSeats} - COALESCE((
  SELECT COUNT(*) FROM reservation_seats rs
  JOIN reservations r ON r.id = rs.reservation_id
  WHERE rs.performance_id = ${performances.id}
    AND rs.released_at IS NULL
    AND (r.status = 'confirmed' OR (r.status = 'pending' AND r.expires_at > ${now.getTime()}))
), 0)`
