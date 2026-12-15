import { sql } from 'drizzle-orm'
import { stages } from '#infrastructure/database/schema.js'
import type { stageCreditRoleValues } from '#infrastructure/database/schema.js'

/**
 * 作品（`stages`）を別名なしで使う外側のクエリに足す列。
 * 内側の `images` や `parties` にも `id` があるため、外側の列は表名で修飾する。
 */

/** 作品のポスター画像の保存先キー。 */
export const stagePoster = sql<string | null>`(
  SELECT i.storage_key
  FROM images AS i
  WHERE i.id = stages.poster_image_id
)`

/** 作品の、指定した役割の先頭の関係者名。 */
export const stageCreditName = (role: (typeof stageCreditRoleValues)[number]) => sql<
  string | null
>`(
  SELECT p.name
  FROM stage_credits AS sc
  JOIN parties AS p ON p.id = sc.party_id
  WHERE sc.stage_id = stages.id AND sc.role = ${role}
  ORDER BY sc.display_order, p.id
  LIMIT 1
)`

/** API では演劇を `stage` と呼ぶ。API を作り直すまでは、DB の `play` をここで読み替える。 */
export type ApiStageType = 'movie' | 'stage' | 'event'

export const apiStageType = sql<ApiStageType>`CASE ${stages.kind} WHEN 'play' THEN 'stage' ELSE ${stages.kind} END`

export const toStageKind = <T extends ApiStageType>(type: T) =>
  (type === 'stage' ? 'play' : type) as T extends 'stage' ? 'play' : Exclude<T, 'stage'>
