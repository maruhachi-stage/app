import { deleteMember as removeFromStore } from '~/features/members/mock/member-store'

/** 会員を削除する。API 化するまでは画面のストアからだけ消す。 */
export async function deleteMember(id: string): Promise<void> {
    removeFromStore(id)
}
