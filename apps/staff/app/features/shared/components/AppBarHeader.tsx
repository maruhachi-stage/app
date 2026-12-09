import type { AppBarElement } from 'material/elements'
import { AppBar } from 'material/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

const HEADER_HEIGHT = 64

/**
 * 本文に重ねる固定高さのヘッダー。
 * スクロール位置に応じて背景のグラデーションとタイトルの透明度を 0→1 にする。
 * ヘッダーは absolute なので、本文のスクロール領域を押し下げない。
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
    const [progress, setProgress] = useState(0)
    const appBarRef = useRef<AppBarElement | null>(null)

    useEffect(() => {
        const main = mainRef.current
        if (!main) return

        const update = () => {
            setProgress(Math.min(1, Math.max(0, main.scrollTop / HEADER_HEIGHT)))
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
                background: transparent;
                box-shadow: none;
            }
        `
        shadow.append(style)
        return () => style.remove()
    }, [])

    return (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-16">
            <div
                className="absolute inset-0 bg-[linear-gradient(180deg,#1a1f29_0%,#11141b_100%)]"
                style={{
                    opacity: progress,
                    maskImage: 'linear-gradient(180deg, black 0%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(180deg, black 0%, transparent 100%)',
                }}
            />
            <div className="pointer-events-auto relative h-full" style={{ opacity: progress }}>
                <AppBar
                    ref={appBarRef}
                    type="small"
                    headline={title}
                    noScroll
                    trailing={trailing}
                />
            </div>
        </div>
    )
}
