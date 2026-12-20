import { useCallback, useEffect, useState } from 'react'
import { getMember } from '~/features/members/api/get-member'
import { updateMember } from '~/features/members/api/update-member'
import type { Member } from '~/features/members/model/member'

/**
 * 会員1件の取得と保存。見つからないときは `notFound` を立て、
 * それ以外の失敗は `error` に入れる。
 */
export function useMemberDetail(id: string) {
    const [member, setMember] = useState<Member | null>(null)
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(!id)
    const [error, setError] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する
    const fetchMember = useCallback(() => {
        if (!id) return Promise.resolve()
        return getMember(id)
            .then((found) => {
                if (found) setMember(found)
                else setNotFound(true)
            })
            .catch((cause) =>
                setError(cause instanceof Error ? cause.message : '会員の読み込みに失敗しました'),
            )
            .finally(() => setLoading(false))
    }, [id])

    useEffect(() => {
        void fetchMember()
    }, [fetchMember])

    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        setNotFound(false)
        await fetchMember()
    }, [fetchMember])

    const save = useCallback(async (updated: Member) => {
        setMember(await updateMember(updated))
    }, [])

    return { member, loading, notFound, error, reload, save }
}
