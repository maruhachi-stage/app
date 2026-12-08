import type { DailySales, SalesTableRow } from '~/features/sales/domain/sales'

export const dailySales: DailySales[] = [
    { date: '11/25', ticket: 1480000, goods: 420000 },
    { date: '11/26', ticket: 1720000, goods: 510000 },
    { date: '11/27', ticket: 1630000, goods: 480000 },
    { date: '11/28', ticket: 2210000, goods: 680000 },
    { date: '11/29', ticket: 2540000, goods: 760000 },
    { date: '11/30', ticket: 1980000, goods: 590000 },
    { date: '12/01', ticket: 2340000, goods: 710000 },
]
export const workSales: SalesTableRow[] = [
    ['星降る夜の約束', '¥8,420,000', '2,918枚'],
    ['名古屋奇譚', '¥6,180,000', '1,284枚'],
    ['未来航路', '¥4,760,000', '1,702枚'],
]
export const categorySales: SalesTableRow[] = [
    ['パンフレット', '¥2,180,000'],
    ['グッズ', '¥1,940,000'],
    ['フード', '¥1,620,000'],
    ['ドリンク', '¥1,280,000'],
]
