import type { Member } from '~/features/members/model/member'
import { writeMember } from '~/features/members/mock/member-store'

/** 会員を保存する。API 化するまでは画面のストアにだけ反映する。 */
export async function updateMember(member: Member): Promise<Member> {
    return writeMember(member)
}
