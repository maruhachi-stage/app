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
export const contentItems: ContentItem[] = [
    {
        id: 1,
        title: '星降る夜の約束',
        reading: 'ほしふるよるのやくそく',
        type: '映画',
        duration: '128分',
        period: '2026/11/01〜2026/12/18',
        rating: 'G',
        status: '公開中',
    },
    {
        id: 2,
        title: '名古屋奇譚',
        reading: 'なごやきたん',
        type: '演劇',
        duration: '145分',
        period: '2026/11/20〜2026/12/05',
        rating: '全年齢',
        status: '公開中',
    },
    {
        id: 3,
        title: '未来航路',
        reading: 'みらいこうろ',
        type: '映画',
        duration: '112分',
        period: '2026/12/20〜2027/01/31',
        rating: 'PG12',
        status: '公開予定',
    },
    {
        id: 4,
        title: '赤い時計塔',
        reading: 'あかいとけいとう',
        type: '演劇',
        duration: '130分',
        period: '2026/10/01〜2026/10/30',
        rating: '全年齢',
        status: '終了',
    },
]
