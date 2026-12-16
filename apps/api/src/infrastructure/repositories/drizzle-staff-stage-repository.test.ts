import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import { resolveStaffStageStatus } from '#domain/entities/staff-stage.js'
import { AppError } from '#domain/errors/appError.js'
import { createDatabase } from '#infrastructure/database/database.js'
import { StaffStageService } from '#application/services/staff-stage-service.js'
import { DrizzleStaffStageRepository } from './drizzle-staff-stage-repository.js'

// test/workers/setup.ts が作品 1 に 2027-01-02 10:00（日本時間）開始の上映 9001 を入れている
const service = () =>
  new StaffStageService(new DrizzleStaffStageRepository(createDatabase(env as { DB: D1Database })))

describe('resolveStaffStageStatus', () => {
  const now = new Date('2026-12-11T00:00:00Z')

  it('最後の上映が終わっていれば終了', () => {
    const lastEndsAt = new Date('2026-12-10T00:00:00Z')
    expect(resolveStaffStageStatus({ status: 'now_showing', lastEndsAt }, now)).toBe('ended')
  })

  it('上映が残っているか、上映が無ければ登録された状態のまま', () => {
    const lastEndsAt = new Date('2026-12-12T00:00:00Z')
    expect(resolveStaffStageStatus({ status: 'now_showing', lastEndsAt }, now)).toBe('now_showing')
    expect(resolveStaffStageStatus({ status: 'coming_soon', lastEndsAt: null }, now)).toBe(
      'coming_soon',
    )
  })
})

describe('StaffStageService', () => {
  it('映画・演劇・イベントをまとめて返し、公開期間を日本時間の日付で返す', async () => {
    const { items } = await service().list(new Date('2026-12-11T00:00:00Z'))
    const types = new Set(items.map((item) => item.type))
    expect(types.has('movie')).toBe(true)
    expect(types.has('stage') || types.has('event')).toBe(true)

    const first = items.find((item) => item.id === 1)
    expect(first?.endDate).toBe('2027-01-02')
    expect(first?.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('詳細ではこれからの上映を残席つきで返す', async () => {
    const detail = await service().get(1, new Date('2027-01-01T00:00:00Z'))
    const schedule = detail.upcomingSchedules.find((item) => item.scheduleId === 9001)
    expect(schedule).toBeDefined()
    expect(schedule?.startsAt).toBe('2027-01-02T01:00:00.000Z')
    expect(schedule?.remainingSeats).toBeLessThanOrEqual(schedule?.totalSeats ?? 0)
  })

  it('最後の上映より後に見ると終了になり、これからの上映は空になる', async () => {
    const detail = await service().get(1, new Date('2100-01-01T00:00:00Z'))
    expect(detail.stage.status).toBe('ended')
    expect(detail.upcomingSchedules).toEqual([])
  })

  it('基本情報を更新し、空の監督・脚本は未登録にする', async () => {
    await service().update(1, {
      title: '更新後のタイトル',
      description: '更新後のあらすじ',
      durationMin: 99,
      status: 'coming_soon',
      playwright: '',
      director: '',
      tags: [],
    })

    const detail = await service().get(1, new Date('2026-12-11T00:00:00Z'))
    expect(detail.stage).toMatchObject({
      title: '更新後のタイトル',
      description: '更新後のあらすじ',
      durationMin: 99,
      playwright: null,
      director: null,
    })
    expect(detail.registeredStatus).toBe('coming_soon')
  })

  it('演劇の脚本と演出を更新する', async () => {
    const before = await service().get(25)
    await service().update(25, {
      title: before.stage.title,
      description: before.stage.description,
      durationMin: before.stage.durationMin,
      status: before.registeredStatus,
      playwright: '新しい脚本',
      director: '新しい演出',
      tags: [],
    })
    const after = await service().get(25)
    expect(after.stage).toMatchObject({ playwright: '新しい脚本', director: '新しい演出' })
  })
})

describe('StaffStageService のタグ', () => {
  it('タグを付けた順に保存し、重複はまとめ、付け直すと前のタグは消える', async () => {
    const base = await service().get(26)
    const input = {
      title: base.stage.title,
      description: base.stage.description,
      durationMin: base.stage.durationMin,
      status: base.registeredStatus,
      playwright: base.stage.playwright,
      director: base.stage.director,
    }
    expect(base.stage.tags).toEqual([])

    await service().update(26, { ...input, tags: ['家族向け', 'SF', '家族向け'] })
    expect((await service().get(26)).stage.tags).toEqual(['家族向け', 'SF'])
    const listed = (await service().list()).items.find((stage) => stage.id === 26)
    expect(listed?.tags).toEqual(['家族向け', 'SF'])

    await service().update(26, { ...input, tags: ['ミュージカル'] })
    expect((await service().get(26)).stage.tags).toEqual(['ミュージカル'])
  })
})

describe('StaffStageService の該当なし', () => {
  it('存在しない作品の更新は NOT_FOUND', async () => {
    const input = {
      title: 'x',
      description: '',
      durationMin: 1,
      status: 'now_showing' as const,
      playwright: null,
      director: null,
      tags: [],
    }
    await expect(service().update(999_999, input)).rejects.toBeInstanceOf(AppError)
  })

  it('存在しない作品は NOT_FOUND', async () => {
    await expect(service().get(999_999)).rejects.toBeInstanceOf(AppError)
  })
})
