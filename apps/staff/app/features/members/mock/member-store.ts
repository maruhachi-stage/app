import type { Member } from '~/features/members/model/member'
import { mockMembers } from '~/features/members/mock/members'

/**
 * 画面確認用の会員データ置き場。会員一覧 API（#83）ができるまでの代わりで、
 * 保存・削除もここにだけ反映する（再読み込みすると初期値に戻る）。
 */
let members: Member[] = mockMembers.map((member) => ({ ...member }))

export function readMembers(): Member[] {
    return members.map((member) => ({ ...member }))
}

export function readMember(id: string): Member | null {
    const found = members.find((member) => member.id === id)
    return found ? { ...found } : null
}

export function writeMember(member: Member): Member {
    members = members.map((row) => (row.id === member.id ? { ...member } : row))
    return { ...member }
}

export function deleteMember(id: string): void {
    members = members.filter((member) => member.id !== id)
}
