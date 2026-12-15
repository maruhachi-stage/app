import { sql } from 'drizzle-orm'

/**
 * The poster image of the screening in the outer query, which must use the
 * `screenings` table without an alias. The outer id is qualified because
 * `images` also has an `id` column.
 */
export const screeningThumbnail = sql<string | null>`(
  SELECT i.storage_key
  FROM images AS i
  WHERE i.id = screenings.poster_image_id
)`
