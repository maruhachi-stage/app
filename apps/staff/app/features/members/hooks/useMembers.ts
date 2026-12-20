import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteMember } from '~/features/members/api/delete-member'
import { getMembers } from '~/features/members/api/get-members'
import {
    filterMembersByName,
    filterMembersByStatus,
    sortMembers,
    type Member,
    type MemberSort,
    type MemberStatusFilter,
} from '~/features/members/model/member'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : 'ユーザー一覧の読み込みに失敗しました'
}

/** 会員一覧。退会者は既定で隠し、状態と並び順は画面から変えられる。 */
export function useMembers() {
    const [members, setMembers] = useState<Member[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')
    const [status, setStatus] = useState<MemberStatusFilter>('active')
    const [sort, setSort] = useState<MemberSort>('id')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する。
    // 初期値が loading=true / error='' なので、mount 時に loading / error を戻す必要はない。
    const fetchMembers = useCallback(
        () =>
            getMembers()
                .then((data) => setMembers(data))
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchMembers()
    }, [fetchMembers])

    // 利用者操作による再読み込みは、読み込み中の表示に戻してから取得をやり直す
    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchMembers()
    }, [fetchMembers])

    // 削除は会員一覧 API（#83）ができるまで、ダミーのストアから消して取り直す
    const removeMember = useCallback(
        async (id: string) => {
            await deleteMember(id)
            await fetchMembers()
        },
        [fetchMembers],
    )

    const results = useMemo(
        () => sortMembers(filterMembersByStatus(filterMembersByName(members, query), status), sort),
        [members, query, status, sort],
    )

    return {
        members: results,
        total: members.length,
        loading,
        error,
        reload,
        query,
        search: setQuery,
        status,
        setStatus,
        sort,
        setSort,
        removeMember,
    }
}
