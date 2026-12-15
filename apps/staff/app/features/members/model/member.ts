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
