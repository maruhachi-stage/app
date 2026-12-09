import { describe, expect, it } from 'vitest'
import { formatDate, formatDateTime, formatYen } from '~/features/shared/lib/format'

describe('format', () => {
    it('日付を YYYY/MM/DD で表示する', () => {
        expect(formatDate(new Date(2026, 10, 3))).toBe('2026/11/03')
        expect(formatDate('2026-11-23T22:41:00')).toBe('2026/11/23')
    })

    it('日時を YYYY/MM/DD HH:mm で表示する', () => {
        expect(formatDateTime('2026-11-23T09:05:00')).toBe('2026/11/23 09:05')
    })

    it('不正な日付は — を返す', () => {
        expect(formatDate('not-a-date')).toBe('—')
        expect(formatDateTime('')).toBe('—')
    })

    it('金額を ¥ とカンマ区切りで表示する', () => {
        expect(formatYen(27040000)).toBe('¥27,040,000')
        expect(formatYen(0)).toBe('¥0')
    })
})
