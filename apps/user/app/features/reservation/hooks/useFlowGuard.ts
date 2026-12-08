import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useReservationFlow } from '~/features/reservation/hooks/useReservationFlow'
import type { FlowStep, GuardResult } from '~/features/reservation/domain/flow'

// 画面を表示できるかどうかをマウント時に一度だけ判定し、進めない場合はリダイレクトする。
// 表示後の状態変化で意図せず離脱しないよう、判定結果はマウント時の値で固定する。
export function useFlowGuard(step: FlowStep): GuardResult {
    const { canProceedTo } = useReservationFlow()
    const navigate = useNavigate()
    const [result] = useState(() => canProceedTo(step))

    useEffect(() => {
        if (!result.ok) navigate(result.redirectTo, { replace: true })
    }, [navigate, result])

    return result
}
