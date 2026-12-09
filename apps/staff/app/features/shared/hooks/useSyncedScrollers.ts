import { useCallback, useRef } from 'react'

/**
 * 複数の横スクロール要素の位置を同期する。ヘッダーと本文を別スクローラに
 * しても列がずれないようにするため。同じ位置への移動はスクロールイベントを
 * 起こさないので、無限ループにはならない。
 */
export function useSyncedScrollers() {
    const scrollers = useRef(new Set<HTMLDivElement>())

    const register = useCallback((el: HTMLDivElement | null) => {
        if (!el) return
        scrollers.current.add(el)
        return () => {
            scrollers.current.delete(el)
        }
    }, [])

    const sync = useCallback((source: HTMLDivElement) => {
        for (const el of scrollers.current) {
            if (el !== source && el.scrollLeft !== source.scrollLeft) {
                el.scrollTo({ left: source.scrollLeft })
            }
        }
    }, [])

    return { register, sync }
}
