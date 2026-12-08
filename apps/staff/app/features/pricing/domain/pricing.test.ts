import { describe, expect, it } from 'vitest'
import {
    createTicketPrice,
    isValidPrice,
    validatePricing,
    type PricingSettings,
} from '~/features/pricing/domain/pricing'

const settings = (): PricingSettings => ({
    effectiveFrom: '2026-12-15',
    tickets: [
        {
            id: 'general',
            label: '一般',
            condition: '',
            price: 1900,
            lateNight: 950,
            lateNightA: 1450,
        },
    ],
    surcharges: [{ id: '3d', label: '3D上映', amount: 400 }],
    serviceDays: [
        { id: 'first', name: 'ファーストデー', condition: '', price: 1300, enabled: true },
    ],
    merchandise: [
        {
            code: 'FD-001',
            name: 'ポップコーン 塩 M',
            category: 'フード',
            price: 500,
            setDiscount: '',
            onSale: true,
        },
    ],
})

describe('isValidPrice', () => {
    it('0 以上の整数だけを受け付ける', () => {
        expect(isValidPrice(0)).toBe(true)
        expect(isValidPrice(1900)).toBe(true)
        expect(isValidPrice(-1)).toBe(false)
        expect(isValidPrice(1.5)).toBe(false)
        expect(isValidPrice(Number.NaN)).toBe(false)
        expect(isValidPrice(1_000_001)).toBe(false)
    })
})

describe('validatePricing', () => {
    it('問題がなければ空配列', () => {
        expect(validatePricing(settings())).toEqual([])
    })

    it('適用開始日が空ならエラー', () => {
        expect(validatePricing({ ...settings(), effectiveFrom: '' })).toContain(
            '適用開始日を入力してください',
        )
    })

    it('不正な金額の箇所を示す', () => {
        const value = settings()
        value.tickets[0].lateNightA = -100
        value.merchandise[0].price = Number.NaN
        expect(validatePricing(value)).toEqual([
            '一般（深夜A席）の料金が正しくありません',
            'ポップコーン 塩 Mの販売価格が正しくありません',
        ])
    })

    it('追加した券種は名前が必要', () => {
        const value = settings()
        value.tickets.push(createTicketPrice('new-1'))
        expect(validatePricing(value)).toEqual(['券種名が空の行があります'])
    })
})
