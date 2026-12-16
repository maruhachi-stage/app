import { useCallback, useEffect, useState } from 'react'
import { getStageDetail, getStages } from '~/features/stages/api/get-stages'
import type { Stage } from '~/features/stages/model/stage'
import type { StageDetail } from '~/features/stages/model/stage-detail'
import { tagSuggestions } from '~/features/stages/model/stage-edit'
import { ApiError } from '~/lib/api-client'

/** 関連作品に並べる件数。 */
const RELATED_LIMIT = 8

type StageDetailState = StageDetail & { related: Stage[]; tagSuggestions: string[] }

/**
 * 作品の詳細と関連作品の取得。作品が無いとき（404）は `notFound` を立て、
 * それ以外の失敗は `error` に入れる。
 */
export function useStageDetail(stageId: number | null) {
    const [detail, setDetail] = useState<StageDetailState | null>(null)
    const [loading, setLoading] = useState(stageId !== null)
    const [notFound, setNotFound] = useState(stageId === null)
    const [error, setError] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する
    const fetchDetail = useCallback(() => {
        if (stageId === null) return Promise.resolve()
        return Promise.all([getStageDetail(stageId), getStages()])
            .then(([found, stages]) =>
                setDetail({
                    ...found,
                    related: relatedStages(found.stage, stages),
                    tagSuggestions: tagSuggestions(stages),
                }),
            )
            .catch((cause) => {
                if (cause instanceof ApiError && cause.status === 404) setNotFound(true)
                else
                    setError(
                        cause instanceof Error ? cause.message : '作品の読み込みに失敗しました',
                    )
            })
            .finally(() => setLoading(false))
    }, [stageId])

    useEffect(() => {
        void fetchDetail()
    }, [fetchDetail])

    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchDetail()
    }, [fetchDetail])

    /** 表示を保ったまま取り直す（保存のあとなど）。 */
    const refresh = useCallback(() => fetchDetail(), [fetchDetail])

    return { detail, loading, notFound, error, reload, refresh }
}

/** 同じ種別の作品を先に、ほかの作品を後ろに並べる。 */
function relatedStages(stage: Stage, stages: readonly Stage[]): Stage[] {
    return stages
        .filter((item) => item.id !== stage.id)
        .sort((a, b) => Number(b.type === stage.type) - Number(a.type === stage.type))
        .slice(0, RELATED_LIMIT)
}
