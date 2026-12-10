import type { Stage } from '~/features/stages/model/stage'

const YEAR = '2026'

/** 一覧・詳細で使うステージ番号（例: st2026001）。 */
export function stageCode(stage: Pick<Stage, 'id'>): string {
    return `st${YEAR}${String(stage.id).padStart(3, '0')}`
}

/** 詳細ページのパス。 */
export function stageDetailPath(stage: Pick<Stage, 'id'>): string {
    return `/stages/${stageCode(stage)}`
}
