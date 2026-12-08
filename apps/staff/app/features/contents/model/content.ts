/** 上映・公演する作品。 */

export type ContentItem = {
    id: number
    title: string
    reading: string
    type: '映画' | '演劇'
    duration: string
    period: string
    rating: string
    status: '公開中' | '公開予定' | '終了'
}
