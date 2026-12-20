import { describe, expect, it } from 'vitest'
import type { Member } from '~/features/members/model/member'
import { findMemberField, MEMBER_FIELDS } from '~/features/members/model/member-field'

const member: Member = {
    id: 'A0001',
    name: '田中 太郎',
    kana: 'たなか たろう',
    email: 'tanaka.taro@example.com',
    phone: '090-1234-0001',
    registeredAt: '2026-11-11',
    lastReservedAt: '2026-11-23',
    reservationCount: 8,
    status: 'active',
}

const field = (key: string) => {
    const found = findMemberField(key)
    if (!found) throw new Error(`field not found: ${key}`)
    return found
}

describe('MEMBER_FIELDS', () => {
    it('編集できる項目が並んでいる', () => {
        expect(MEMBER_FIELDS.map((item) => item.label)).toEqual([
            'ユーザー名',
            'ふりがな',
            'メールアドレス',
            '電話番号',
            '状態',
        ])
    })

    it('現在値を入力欄の文字列として返す', () => {
        expect(field('name').value(member)).toBe('田中 太郎')
        expect(field('status').value(member)).toBe('active')
    })
})

describe('validate', () => {
    it('ユーザー名は空を許さない', () => {
        expect(field('name').validate('  ')).toBe('ユーザー名を入力してください')
        expect(field('name').validate('田中 次郎')).toBeNull()
    })

    it('メールアドレスは形式を見る', () => {
        expect(field('email').validate('')).toBe('メールアドレスを入力してください')
        expect(field('email').validate('tanaka')).toBe('メールアドレスの形式が正しくありません')
        expect(field('email').validate('tanaka@example.com')).toBeNull()
    })

    it('電話番号は数字とハイフンだけを受け付ける', () => {
        expect(field('phone').validate('090-1234-abc')).toBe(
            '電話番号は数字とハイフンで入力してください',
        )
        expect(field('phone').validate('')).toBeNull()
    })
})

describe('apply', () => {
    it('前後の空白を落として反映し、ほかの項目は変えない', () => {
        const updated = field('name').apply(member, ' 田中 次郎 ')

        expect(updated.name).toBe('田中 次郎')
        expect(updated.id).toBe('A0001')
        expect(updated.reservationCount).toBe(8)
    })

    it('状態は withdrawn 以外を有効として扱う', () => {
        expect(field('status').apply(member, 'withdrawn').status).toBe('withdrawn')
        expect(field('status').apply(member, 'unknown').status).toBe('active')
    })
})
