import { describe, expect, it } from 'vitest'
import { drizzle } from 'drizzle-orm/d1'
import { stages } from '#infrastructure/database/schema.js'
import { apiStageType, stageCreditName, stagePoster, toStageKind } from './stage-columns.js'

// SQL 生成だけを検証するため、D1 クライアントはダミーで構いません。
const db = drizzle({} as unknown as D1Database)

describe('stage columns', () => {
  it('qualifies the outer stage in the poster and credit subqueries', () => {
    const query = db
      .select({ poster: stagePoster, director: stageCreditName('director') })
      .from(stages)
      .toSQL()

    expect(query.sql).toContain('i.id = stages.poster_image_id')
    expect(query.sql).toContain('sc.stage_id = stages.id')
    expect(query.params).toContain('director')
  })

  it('reads the play kind as the API stage type and back', () => {
    const query = db.select({ type: apiStageType }).from(stages).toSQL()
    expect(query.sql).toContain("WHEN 'play' THEN 'stage'")
    expect(toStageKind('stage')).toBe('play')
    expect(toStageKind('event')).toBe('event')
  })
})
