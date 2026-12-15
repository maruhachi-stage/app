import { env } from 'cloudflare:test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '#types.js'
import { createDatabase } from './database.js'
import { seedSchedules } from './seedSchedules.js'

const db = (env as unknown as Env).DB

const countOverlaps = () =>
  db
    .prepare(
      `SELECT COUNT(*) AS count FROM performances x JOIN performances y
        ON x.screen_id = y.screen_id AND x.id < y.id
        AND x.starts_at < y.ends_at AND y.starts_at < x.ends_at`,
    )
    .first<number>('count')

const jstDates = () =>
  db
    .prepare(
      `SELECT DISTINCT date(starts_at / 1000 + 32400, 'unixepoch') AS day
        FROM performances WHERE id != 9001 ORDER BY day`,
    )
    .all<{ day: string }>()

describe('seedSchedules', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('fills seven JST days from today without overlapping any screen', async () => {
    // 毎日の定期実行と同じ 00:00 JST
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-14T15:00:00Z'))

    await seedSchedules(createDatabase({ DB: db }))

    expect(await countOverlaps()).toBe(0)
    const days = (await jstDates()).results.map((row) => row.day)
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-12-15')
    const types = await db
      .prepare(
        `SELECT DISTINCT g.kind AS type FROM performances s JOIN stages g ON g.id = s.stage_id`,
      )
      .all<{ type: string }>()
    expect(types.results.map((row) => row.type).sort()).toEqual(['event', 'movie', 'play'])
  })
})
