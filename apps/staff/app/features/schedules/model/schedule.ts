/** スクリーン予定の上映枠。 */

export type ScheduleSlot = {
    id: number
    screen: string
    title: string
    time: string
    /** タイムテーブル上の開始位置（%） */
    left: number
    /** タイムテーブル上の幅（%） */
    width: number
    /** 満席率（%） */
    rate: number
}
