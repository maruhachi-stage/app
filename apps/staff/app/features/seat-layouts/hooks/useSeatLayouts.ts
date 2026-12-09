import { useCallback, useEffect, useState } from 'react'
import { getSeatLayouts } from '~/features/seat-layouts/api/get-seat-layouts'
import type { StaffScreen } from '~/features/shared/model/staff-screen'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : '座席レイアウトの読み込みに失敗しました'
}

export function useSeatLayouts() {
    const [screens, setScreens] = useState<StaffScreen[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する。
    // 初期値が loading=true / error='' なので、mount 時に loading / error を戻す必要はない。
    const fetchScreens = useCallback(
        () =>
            getSeatLayouts()
                .then((data) => setScreens(data))
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchScreens()
    }, [fetchScreens])

    // 利用者操作による再読み込みは、読み込み中の表示に戻してから取得をやり直す
    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchScreens()
    }, [fetchScreens])

    return { screens, loading, error, reload }
}
