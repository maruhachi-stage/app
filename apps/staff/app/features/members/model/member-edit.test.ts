import { describe, expect, it } from 'vitest'
import type { Member } from '~/features/members/model/member'
import {
    applyEditValues,
    toEditValues,
    validateMemberEdit,
    type MemberEditValues,
} from '~/features/members/model/member-edit'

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

const values = (patch: Partial<MemberEditValues> = {}): MemberEditValues => ({
    ...toEditValues(member),
    ...patch,
})

describe('toEditValues', () => {
    it('編集できる項目だけを取り出す', () => {
        expect(toEditValues(member)).toEqual({
            name: '田中 太郎',
            kana: 'たなか たろう',
            email: 'tanaka.taro@example.com',
            phone: '090-1234-0001',
            status: 'active',
        })
    })
})

describe('applyEditValues', () => {
    it('前後の空白を落として反映し、編集しない項目は元の値を残す', () => {
        const updated = applyEditValues(
            member,
            values({ name: ' 田中 次郎 ', status: 'withdrawn' }),
        )

        expect(updated.name).toBe('田中 次郎')
        expect(updated.status).toBe('withdrawn')
        expect(updated.id).toBe('A0001')
        expect(updated.registeredAt).toBe('2026-11-11')
        expect(updated.reservationCount).toBe(8)
    })
})

describe('validateMemberEdit', () => {
    it('問題がなければ null', () => {
        expect(validateMemberEdit(values())).toBeNull()
    })

    it('ユーザー名が空ならエラー', () => {
        expect(validateMemberEdit(values({ name: '  ' }))).toBe('ユーザー名を入力してください')
    })

    it('メールアドレスが空・形式違いならエラー', () => {
        expect(validateMemberEdit(values({ email: '' }))).toBe('メールアドレスを入力してください')
        expect(validateMemberEdit(values({ email: 'tanaka' }))).toBe(
            'メールアドレスの形式が正しくありません',
        )
    })

    it('電話番号は数字とハイフンだけを受け付ける', () => {
        expect(validateMemberEdit(values({ phone: '090-1234-abc' }))).toBe(
            '電話番号は数字とハイフンで入力してください',
        )
        expect(validateMemberEdit(values({ phone: '' }))).toBeNull()
    })
})
