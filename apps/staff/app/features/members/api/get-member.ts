import type { Member } from '~/features/members/model/member'
import { readMember } from '~/features/members/mock/member-store'

/** 会員1件を取得する。見つからないときは null。 */
export async function getMember(id: string): Promise<Member | null> {
    return readMember(id)
}
