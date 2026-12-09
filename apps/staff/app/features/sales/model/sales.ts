/** 売上管理の集計。 */

/** 日別売上（チケットと物販の積み上げ表示用）。 */
export type DailySales = {
    date: string
    ticket: number
    goods: number
}

/** 作品別・カテゴリ別の売上表の1行（例: [名称, 売上, 枚数]）。 */
export type SalesTableRow = readonly string[]
