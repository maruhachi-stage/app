/** 作品の公開状態。 */
export type StageStatus = 'now_showing' | 'coming_soon' | 'ended'

/** 作品の種別。 */
export type StageType = 'movie' | 'stage' | 'event'

/** 映画特有の情報。 */
export type MovieInfo = {
    director: string
    distributor: string
    cast: string[]
    genre: string
    rating: 'G' | 'PG12' | 'R15+'
}

/** 演劇特有の情報。 */
export type PlayInfo = {
    playwright: string
    director: string
    troupe: string
    cast: string[]
    ageRestriction: '全年齢' | '15+' | '18+'
}

/** イベント特有の情報。 */
export type EventInfo = {
    organizer: string
    performers: string[]
    category: string
}

/** 作品マスターの共通情報（親）。 */
type StageBase = {
    id: number
    title: string
    reading: string
    durationMin: number
    startDate: string
    endDate: string
    status: StageStatus
    thumbnailUrl: string | null
    description: string
}

export type MovieStage = StageBase & { type: 'movie'; detail: MovieInfo }
export type PlayStage = StageBase & { type: 'stage'; detail: PlayInfo }
export type EventStage = StageBase & { type: 'event'; detail: EventInfo }

/**
 * ステージ（作品）が親で、種別ごとの情報を `detail` にぶら下げる。
 * `type` で判別できるので、`detail` は種別に応じて安全に絞り込める。
 */
export type Stage = MovieStage | PlayStage | EventStage

export const STAGE_TYPE_LABEL: Record<StageType, string> = {
    movie: '映画',
    stage: '演劇',
    event: 'イベント',
}

export const STAGE_STATUS_LABEL: Record<StageStatus, string> = {
    now_showing: '公開中',
    coming_soon: '公開予定',
    ended: '終了',
}

/** 公開期間の表示。 */
export function stagePeriod(stage: Stage): string {
    return `${stage.startDate.replaceAll('-', '/')}〜${stage.endDate.replaceAll('-', '/')}`
}

export type StageSort = 'status' | 'start' | 'title'

const STATUS_ORDER: Record<StageStatus, number> = {
    now_showing: 0,
    coming_soon: 1,
    ended: 2,
}

/** 一覧の並び替え。既定は 公開中 → 公開予定 → 終了、同じ状態なら開始日順。 */
export function sortStages(stages: readonly Stage[], sort: StageSort): Stage[] {
    const sorted = [...stages]
    if (sort === 'title') return sorted.sort((a, b) => a.reading.localeCompare(b.reading, 'ja'))
    if (sort === 'start') return sorted.sort((a, b) => a.startDate.localeCompare(b.startDate))
    return sorted.sort((a, b) => {
        const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
        return byStatus !== 0 ? byStatus : a.startDate.localeCompare(b.startDate)
    })
}
