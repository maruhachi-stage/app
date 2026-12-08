import { useEffect, useRef, useState } from 'react'

// visible が true になってから minimumMs が経過するまでは true を返し続ける。
// 短時間で終わる読み込みで表示がちらつかないようにするために使う。
export function useMinimumVisible(visible: boolean, minimumMs: number): boolean {
    const [minimumElapsed, setMinimumElapsed] = useState(true)
    const timerRef = useRef<number | null>(null)

    useEffect(() => {
        // 次の表示に備えて、最低表示時間のラッチを外す
        if (!visible) return () => setMinimumElapsed(false)

        // visible が false に戻っても経過を数え続ける必要があるため、ここでは解除しない
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null
            setMinimumElapsed(true)
        }, minimumMs)
    }, [minimumMs, visible])

    useEffect(
        () => () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        },
        [],
    )

    return visible || !minimumElapsed
}
