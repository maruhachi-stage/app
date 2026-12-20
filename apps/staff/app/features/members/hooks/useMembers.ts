import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMembers } from '~/features/members/api/get-members'
import { filterMembersByName, type Member } from '~/features/members/model/member'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : 'ユーザー一覧の読み込みに失敗しました'
}

export function useMembers() {
    const [members, setMembers] = useState<Member[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')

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

    // 保存・削除は会員一覧 API（#83）ができるまで画面の state だけで反映する
    const updateMember = useCallback((member: Member) => {
        setMembers((current) => current.map((row) => (row.id === member.id ? member : row)))
    }, [])

    const removeMember = useCallback((id: string) => {
        setMembers((current) => current.filter((row) => row.id !== id))
    }, [])

    const results = useMemo(() => filterMembersByName(members, query), [members, query])

    return {
        members: results,
        total: members.length,
        loading,
        error,
        reload,
        query,
        search: setQuery,
        updateMember,
        removeMember,
    }
}
