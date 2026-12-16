/** 作品の公開状態。「終了」は API が上映予定から判定する。 */
export type StageStatus = 'now_showing' | 'coming_soon' | 'ended'

/** 作品の種別。 */
export type StageType = 'movie' | 'stage' | 'event'

/**
 * ステージ（作品）。`GET /api/v1/staff/stages` の1件をそのまま表す。
 * 配給・キャスト・劇団などは DB にまだ無いため持たない（画面では「—」を出す）。
 */
export type Stage = {
    id: number
    type: StageType
    title: string
    description: string
    durationMin: number
    thumbnailUrl: string | null
    status: StageStatus
    /** 脚本（演劇） */
    playwright: string | null
    /** 監督（映画）・演出（演劇） */
    director: string | null
    /** スタッフが付けたタグ（管理画面だけで使う） */
    tags: string[]
    /** 公開期間（YYYY-MM-DD）。上映が1件も無ければ null */
    startDate: string | null
    endDate: string | null
}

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

/** 値が無い項目の表示。 */
export const EMPTY_VALUE = '—'

/** 公開期間の表示。上映が無ければ「—」。 */
export function stagePeriod(stage: Pick<Stage, 'startDate' | 'endDate'>): string {
    if (!stage.startDate || !stage.endDate) return EMPTY_VALUE
    return `${stage.startDate.replaceAll('-', '/')}〜${stage.endDate.replaceAll('-', '/')}`
}

export type StageSort = 'status' | 'start' | 'title'

const STATUS_ORDER: Record<StageStatus, number> = {
    now_showing: 0,
    coming_soon: 1,
    ended: 2,
}

/** 開始日の比較。公開期間が無い作品は後ろへ回す。 */
function compareStart(a: Stage, b: Stage): number {
    if (a.startDate === b.startDate) return 0
    if (!a.startDate) return 1
    if (!b.startDate) return -1
    return a.startDate.localeCompare(b.startDate)
}

/** 一覧の並び替え。既定は 公開中 → 公開予定 → 終了、同じ状態なら開始日順。 */
export function sortStages(stages: readonly Stage[], sort: StageSort): Stage[] {
    const sorted = [...stages]
    if (sort === 'title') return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ja'))
    if (sort === 'start') return sorted.sort(compareStart)
    return sorted.sort((a, b) => {
        const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
        return byStatus !== 0 ? byStatus : compareStart(a, b)
    })
}
