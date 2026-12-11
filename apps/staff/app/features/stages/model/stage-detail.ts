/** 詳細ページのモック用ステージ番号。 */
export const STAGE_DETAIL_CODE = 'st2026001'

/** 詳細ページのパス。 */
export function stageDetailPath(code: string = STAGE_DETAIL_CODE): string {
    return `/stages/${code}`
}
