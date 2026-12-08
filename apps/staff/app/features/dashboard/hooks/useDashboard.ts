import { useCallback, useEffect, useState } from 'react'
import { getOverview } from '~/features/dashboard/api/get-overview'
import type { StaffOverview } from '~/features/shared/model/staff-screen'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : '管理情報の読み込みに失敗しました'
}

export function useDashboard() {
    const [overview, setOverview] = useState<StaffOverview | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する。
    // 初期値が loading=true / error='' なので、mount 時に loading / error を戻す必要はない。
    const fetchOverview = useCallback(
        () =>
            getOverview()
                .then((data) => setOverview(data))
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchOverview()
    }, [fetchOverview])

    // 利用者操作による再読み込みは、読み込み中の表示に戻してから取得をやり直す
    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchOverview()
    }, [fetchOverview])

    return { overview, loading, error, reload }
}
