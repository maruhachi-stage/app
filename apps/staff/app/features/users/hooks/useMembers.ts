import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMembers } from '~/features/users/api/get-members'
import { filterMembersByName, type Member } from '~/features/users/domain/member'

export function useMembers() {
    const [members, setMembers] = useState<Member[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')

    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            setMembers(await getMembers())
        } catch (cause) {
            setError(
                cause instanceof Error ? cause.message : 'ユーザー一覧の読み込みに失敗しました',
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void reload()
    }, [reload])

    const results = useMemo(() => filterMembersByName(members, query), [members, query])

    return {
        members: results,
        total: members.length,
        loading,
        error,
        reload,
        query,
        search: setQuery,
    }
}
