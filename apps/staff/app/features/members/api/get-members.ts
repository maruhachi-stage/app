import type { Member } from '~/features/members/model/member'
import { mockMembers } from '~/features/members/mock/members'

/**
 * 会員一覧を取得する。会員一覧 API（#83）ができるまではダミーデータを返す。
 * API に差し替えるときは、このファイルだけを `apiRequest` を使う実装に置き換える。
 */
export async function getMembers(): Promise<Member[]> {
    return mockMembers.map((member) => ({ ...member }))
}
