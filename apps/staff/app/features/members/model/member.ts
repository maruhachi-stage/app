/** 劇場サイトに登録している会員（ユーザ管理画面の対象）。 */
export type MemberStatus = 'active' | 'withdrawn'

export type Member = {
    id: string
    name: string
    kana: string
    email: string
    phone: string
    registeredAt: string
    lastReservedAt: string | null
    reservationCount: number
    status: MemberStatus
}

export const MEMBER_STATUS_LABELS: Record<MemberStatus, string> = {
    active: '有効',
    withdrawn: '退会',
}

const normalize = (value: string) => value.replace(/\s+/g, '').toLowerCase()

/** 名前・ふりがなの部分一致で絞り込む。空白の有無と大文字小文字は区別しない。 */
export function filterMembersByName(members: readonly Member[], query: string): Member[] {
    const keyword = normalize(query)
    if (!keyword) return [...members]
    return members.filter(
        (member) =>
            normalize(member.name).includes(keyword) || normalize(member.kana).includes(keyword),
    )
}

/** 一覧で絞り込む状態。'all' は絞り込まない。 */
export type MemberStatusFilter = 'all' | MemberStatus

/** 一覧の並び替え。 */
export type MemberSort = 'id' | 'name' | 'registered' | 'status'

export const MEMBER_SORT_LABELS: Record<MemberSort, string> = {
    id: '会員番号順',
    name: '名前順',
    registered: '登録日順',
    status: '状態順',
}

/** 列ごとの既定の向き。登録日は新しい順に見たいので降順にする。 */
export const MEMBER_SORT_DIRECTIONS: Record<MemberSort, 'asc' | 'desc'> = {
    id: 'asc',
    name: 'asc',
    registered: 'desc',
    status: 'asc',
}

const STATUS_ORDER: Record<MemberStatus, number> = {
    active: 0,
    withdrawn: 1,
}

/** 状態で絞り込む。'all' なら全件を返す。 */
export function filterMembersByStatus(
    members: readonly Member[],
    status: MemberStatusFilter,
): Member[] {
    if (status === 'all') return [...members]
    return members.filter((member) => member.status === status)
}

/** 並び替えの比較関数。同じ状態なら会員番号順にして結果を安定させる。 */
function compareMembers(sort: MemberSort): (a: Member, b: Member) => number {
    if (sort === 'name') return (a, b) => a.kana.localeCompare(b.kana, 'ja')
    if (sort === 'registered') return (a, b) => b.registeredAt.localeCompare(a.registeredAt)
    if (sort === 'status') {
        return (a, b) => {
            const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
            return byStatus !== 0 ? byStatus : a.id.localeCompare(b.id)
        }
    }
    return (a, b) => a.id.localeCompare(b.id)
}

/** 一覧の並び替え。状態は 有効 → 退会、名前はふりがな順になる。 */
export function sortMembers(members: readonly Member[], sort: MemberSort): Member[] {
    return [...members].sort(compareMembers(sort))
}
