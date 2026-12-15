import { useCallback, useEffect, useState } from 'react'
import { getStages } from '~/features/stages/api/get-stages'
import type { Stage } from '~/features/stages/model/stage'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : '作品の読み込みに失敗しました'
}

/** 作品一覧の取得。読み込み中・エラー・再読み込みをまとめる。 */
export function useStages() {
    const [stages, setStages] = useState<Stage[] | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する
    const fetchStages = useCallback(
        () =>
            getStages()
                .then((data) => setStages(data))
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchStages()
    }, [fetchStages])

    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchStages()
    }, [fetchStages])

    return { stages, loading, error, reload }
}
