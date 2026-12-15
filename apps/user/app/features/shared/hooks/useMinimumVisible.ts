import { useEffect, useRef, useState } from 'react'

// visible が true になってから minimumMs が経過するまでは true を返し続ける。
// 短時間で終わる読み込みで表示がちらつかないようにするために使う。
export function useMinimumVisible(visible: boolean, minimumMs: number): boolean {
    const [minimumElapsed, setMinimumElapsed] = useState(true)
    const timerRef = useRef<number | null>(null)

    useEffect(() => {
        if (!visible) return

        // ラッチを外してから最低表示時間を数える。StrictMode の再実行で
        // 二重に外れないよう、effect 内では同期的に state を更新しない。
        // visible が false に戻っても経過を数え続けるため、解除は unmount のみ。
        const frame = window.requestAnimationFrame(() => setMinimumElapsed(false))
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null
            setMinimumElapsed(true)
        }, minimumMs)

        return () => window.cancelAnimationFrame(frame)
    }, [minimumMs, visible])

    useEffect(
        () => () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        },
        [],
    )

    return visible || !minimumElapsed
}
