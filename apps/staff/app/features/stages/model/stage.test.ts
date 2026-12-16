import { describe, expect, it } from 'vitest'
import { sortStages, stagePeriod, type Stage } from '~/features/stages/model/stage'
import { parseStageCode, stageCode } from '~/features/stages/model/stage-detail'

const stage = (id: number, overrides: Partial<Stage> = {}): Stage => ({
    id,
    type: 'movie',
    title: `作品${id}`,
    description: '',
    durationMin: 120,
    thumbnailUrl: null,
    status: 'now_showing',
    playwright: null,
    director: null,
    tags: [],
    startDate: null,
    endDate: null,
    ...overrides,
})

describe('ステージ番号', () => {
    it('作品 ID と相互に変換できる', () => {
        expect(stageCode({ id: 8 })).toBe('st2026008')
        expect(parseStageCode('st2026008')).toBe(8)
        expect(parseStageCode('st20261234')).toBe(1234)
    })

    it('形式が違えば null', () => {
        expect(parseStageCode(undefined)).toBeNull()
        expect(parseStageCode('st2099001')).toBeNull()
        expect(parseStageCode('st2026000')).toBeNull()
        expect(parseStageCode('abc')).toBeNull()
    })
})

describe('stagePeriod', () => {
    it('上映が無ければ「—」', () => {
        expect(stagePeriod(stage(1))).toBe('—')
        expect(stagePeriod(stage(1, { startDate: '2026-12-01', endDate: '2027-01-15' }))).toBe(
            '2026/12/01〜2027/01/15',
        )
    })
})

describe('sortStages', () => {
    it('開始日順では公開期間の無い作品を後ろへ回す', () => {
        const items = [
            stage(1),
            stage(2, { startDate: '2027-01-01', endDate: '2027-01-31' }),
            stage(3, { startDate: '2026-12-01', endDate: '2026-12-31' }),
        ]
        expect(sortStages(items, 'start').map((x) => x.id)).toEqual([3, 2, 1])
    })

    it('既定は 公開中 → 公開予定 → 終了', () => {
        const items = [
            stage(1, { status: 'ended' }),
            stage(2, { status: 'coming_soon' }),
            stage(3, { status: 'now_showing' }),
        ]
        expect(sortStages(items, 'status').map((x) => x.id)).toEqual([3, 2, 1])
    })
})
