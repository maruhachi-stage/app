import { describe, expect, it } from 'vitest'
import { filterMembersByName, type Member } from '~/features/members/model/member'

const member = (id: string, name: string, kana: string): Member => ({
    id,
    name,
    kana,
    email: `${id}@example.com`,
    phone: '090-0000-0000',
    registeredAt: '2026-11-11',
    lastReservedAt: null,
    reservationCount: 0,
    status: 'active',
})

const members = [
    member('A0001', '田中 太郎', 'たなか たろう'),
    member('A0002', '佐藤 花子', 'さとう はなこ'),
    member('A0003', 'Smith John', 'すみす じょん'),
]

describe('filterMembersByName', () => {
    it('空の検索語なら全件を返す', () => {
        expect(filterMembersByName(members, '  ')).toHaveLength(3)
    })

    it('名前の部分一致で絞り込む（空白は無視する）', () => {
        expect(filterMembersByName(members, '田中太郎').map((x) => x.id)).toEqual(['A0001'])
    })

    it('ふりがなでも絞り込める', () => {
        expect(filterMembersByName(members, 'はなこ').map((x) => x.id)).toEqual(['A0002'])
    })

    it('英字は大文字小文字を区別しない', () => {
        expect(filterMembersByName(members, 'smith').map((x) => x.id)).toEqual(['A0003'])
    })
})
