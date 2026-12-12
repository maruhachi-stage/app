import type { Stage } from '~/features/stages/model/stage'

const YEAR = '2026'

/** 一覧・詳細で使うステージ番号（例: st2026001）。 */
export function stageCode(stage: Pick<Stage, 'id'>): string {
    return `st${YEAR}${String(stage.id).padStart(3, '0')}`
}

/** ステージ番号から作品 ID を取り出す。形式が違えば null。 */
export function parseStageCode(code: string | undefined): number | null {
    const match = new RegExp(`^st${YEAR}(\\d{3,})$`).exec(code ?? '')
    const id = match ? Number(match[1]) : NaN
    return Number.isInteger(id) && id > 0 ? id : null
}

/** 詳細ページのパス。 */
export function stageDetailPath(stage: Pick<Stage, 'id'>): string {
    return `/stages/${stageCode(stage)}`
}

/** 詳細に並べる上映（スクリーン・日時・満席率）。 */
export type StageScreening = {
    id: number
    screen: string
    time: string
    /** 満席率（%） */
    rate: number
}

export type StageDetail = {
    stage: Stage
    screenings: StageScreening[]
}
