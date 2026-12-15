import { useCallback, useState, type MouseEvent } from 'react'

const STORAGE_KEY = 'maruhachi-sidebar-expanded'

function readExpanded(): boolean {
    if (typeof window === 'undefined') return true
    return window.localStorage.getItem(STORAGE_KEY) !== 'collapsed'
}

/**
 * サイドバーの開閉状態。状態と保存、クリック時のフォーカス処理までをここに閉じ込める。
 * マウス操作のあとはフォーカスを外して丸アイコンに戻し、キーボード操作（detail === 0）は保つ。
 */
export function useSidebarExpanded() {
    const [expanded, setExpanded] = useState(readExpanded)

    const toggle = useCallback((event: MouseEvent<HTMLElement>) => {
        if (event.detail > 0) event.currentTarget.blur()
        setExpanded((prev) => {
            const next = !prev
            window.localStorage.setItem(STORAGE_KEY, next ? 'expanded' : 'collapsed')
            return next
        })
    }, [])

    return { expanded, toggle }
}
