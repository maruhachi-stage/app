import type { AppBarElement } from 'material/elements'
import { AppBar } from 'material/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

const LARGE_APP_BAR_HEIGHT = 120
const COMPACT_APP_BAR_HEIGHT = 64
const SCROLL_THRESHOLD = 4

/**
 * 大きなタイトルから小さなヘッダーへ圧縮する AppBar。
 * 本文のスクロール位置を見て高さとスクロール状態を切り替える。
 */
export function AppBarHeader({
    title,
    mainRef,
    trailing,
}: {
    title: string
    mainRef: RefObject<HTMLElement | null>
    trailing?: ReactNode
}) {
    const [scrolled, setScrolled] = useState(false)
    const appBarRef = useRef<AppBarElement | null>(null)

    useEffect(() => {
        const main = mainRef.current
        if (!main) return

        const update = () => {
            const next = main.scrollTop > SCROLL_THRESHOLD
            setScrolled(next)
            appBarRef.current?.setScrollState(next)
        }

        update()
        main.addEventListener('scroll', update, { passive: true })
        return () => main.removeEventListener('scroll', update)
    }, [mainRef])

    useEffect(() => {
        const shadow = appBarRef.current?.shadowRoot
        if (!shadow) return

        const style = document.createElement('style')
        style.textContent = `
            .mtrl-top-app-bar {
                background: linear-gradient(180deg, #1a1f29 0%, transparent 100%);
            }
            .mtrl-top-app-bar--scrolled {
                background: #11141b;
            }
        `
        shadow.append(style)
        return () => style.remove()
    }, [])

    return (
        <div
            className="relative flex-none overflow-hidden transition-[height] duration-300 ease-out"
            style={{ height: scrolled ? COMPACT_APP_BAR_HEIGHT : LARGE_APP_BAR_HEIGHT }}
        >
            <AppBar
                ref={appBarRef}
                type="large-flexible"
                headline={title}
                noScroll
                trailing={trailing}
            />
        </div>
    )
}
