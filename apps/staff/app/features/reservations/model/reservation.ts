/** 予約一覧の1件。 */

export type Reservation = {
    id: string
    name: string
    phone: string
    work: string
    date: string
    screen: string
    seats: string
    count: number
    amount: string
    payment: string
    status: '確定' | 'キャンセル' | '実施済'
}
