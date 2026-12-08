/** 料金設定画面の型と入力チェック（項目は Issue #82 の表に合わせる）。金額はすべて税込。 */

export type TicketPrice = {
    id: string
    label: string
    condition: string
    price: number
    lateNight: number
    lateNightA: number
}

export type TicketPriceColumn = 'price' | 'lateNight' | 'lateNightA'

export const TICKET_PRICE_COLUMNS: readonly { key: TicketPriceColumn; label: string }[] = [
    { key: 'price', label: '料金' },
    { key: 'lateNight', label: '深夜5割' },
    { key: 'lateNightA', label: '深夜A席' },
]

export type Surcharge = {
    id: string
    label: string
    amount: number
}

export type ServiceDay = {
    id: string
    name: string
    condition: string
    price: number
    enabled: boolean
}

export type MerchandisePrice = {
    code: string
    name: string
    category: string
    price: number
    setDiscount: string
    onSale: boolean
}

export type PricingSettings = {
    /** 変更を反映し始める日（YYYY-MM-DD） */
    effectiveFrom: string
    tickets: TicketPrice[]
    surcharges: Surcharge[]
    serviceDays: ServiceDay[]
    merchandise: MerchandisePrice[]
}

export const MAX_PRICE = 1_000_000

export function isValidPrice(value: number): boolean {
    return Number.isInteger(value) && value >= 0 && value <= MAX_PRICE
}

/** 入力に問題がある箇所を、画面に出せる文言で返す。空なら保存できる。 */
export function validatePricing(settings: PricingSettings): string[] {
    const errors: string[] = []
    if (!/^\d{4}-\d{2}-\d{2}$/.test(settings.effectiveFrom))
        errors.push('適用開始日を入力してください')

    for (const ticket of settings.tickets) {
        const name = ticket.label.trim()
        if (!name) errors.push('券種名が空の行があります')
        for (const column of TICKET_PRICE_COLUMNS) {
            if (!isValidPrice(ticket[column.key]))
                errors.push(`${name || '新しい券種'}（${column.label}）の料金が正しくありません`)
        }
    }
    for (const surcharge of settings.surcharges) {
        if (!isValidPrice(surcharge.amount))
            errors.push(`${surcharge.label}の加算額が正しくありません`)
    }
    for (const day of settings.serviceDays) {
        if (!isValidPrice(day.price)) errors.push(`${day.name}の料金が正しくありません`)
    }
    for (const item of settings.merchandise) {
        if (!isValidPrice(item.price)) errors.push(`${item.name}の販売価格が正しくありません`)
    }
    return errors
}

export function createTicketPrice(id: string): TicketPrice {
    return { id, label: '', condition: '', price: 0, lateNight: 0, lateNightA: 0 }
}
