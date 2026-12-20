import { describe, expect, it } from 'vitest'
import {
    filterMembersByName,
    filterMembersByStatus,
    sortMembers,
    type Member,
} from '~/features/members/model/member'

const member = (
    id: string,
    name: string,
    kana: string,
    overrides: Partial<Member> = {},
): Member => ({
    id,
    name,
    kana,
    email: `${id}@example.com`,
    phone: '090-0000-0000',
    registeredAt: '2026-11-11',
    lastReservedAt: null,
    reservationCount: 0,
    status: 'active',
    ...overrides,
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

describe('filterMembersByStatus', () => {
    const mixed = [
        member('A0001', '田中 太郎', 'たなか たろう'),
        member('A0002', '佐藤 花子', 'さとう はなこ', { status: 'withdrawn' }),
        member('A0003', 'Smith John', 'すみす じょん'),
    ]

    it('all なら全件を返す', () => {
        expect(filterMembersByStatus(mixed, 'all')).toHaveLength(3)
    })

    it('有効だけに絞り込む', () => {
        expect(filterMembersByStatus(mixed, 'active').map((x) => x.id)).toEqual(['A0001', 'A0003'])
    })

    it('退会だけに絞り込む', () => {
        expect(filterMembersByStatus(mixed, 'withdrawn').map((x) => x.id)).toEqual(['A0002'])
    })
})

describe('sortMembers', () => {
    it('既定の会員番号順に並べる', () => {
        const shuffled = [members[2], members[0], members[1]]
        expect(sortMembers(shuffled, 'id').map((x) => x.id)).toEqual(['A0001', 'A0002', 'A0003'])
    })

    it('名前はふりがなの五十音順にする', () => {
        expect(sortMembers(members, 'name').map((x) => x.id)).toEqual(['A0002', 'A0003', 'A0001'])
    })

    it('登録日は新しい順にする', () => {
        const rows = [
            member('A0001', '田中 太郎', 'たなか たろう'),
            member('A0002', '佐藤 花子', 'さとう はなこ', { registeredAt: '2026-11-20' }),
            member('A0003', 'Smith John', 'すみす じょん', { registeredAt: '2026-11-15' }),
        ]
        expect(sortMembers(rows, 'registered').map((x) => x.id)).toEqual([
            'A0002',
            'A0003',
            'A0001',
        ])
    })

    it('状態は有効を先にし、同じ状態なら会員番号順にする', () => {
        const rows = [
            member('A0003', 'Smith John', 'すみす じょん', { status: 'withdrawn' }),
            member('A0002', '佐藤 花子', 'さとう はなこ'),
            member('A0001', '田中 太郎', 'たなか たろう'),
        ]
        expect(sortMembers(rows, 'status').map((x) => x.id)).toEqual(['A0001', 'A0002', 'A0003'])
    })

    it('元の配列を書き換えない', () => {
        const rows = [members[1], members[0]]
        sortMembers(rows, 'id')
        expect(rows.map((x) => x.id)).toEqual(['A0002', 'A0001'])
    })
})
