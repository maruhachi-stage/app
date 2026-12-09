import { useEffect, useRef, useState } from 'react'

type RailFade = {
    top: boolean
    bottom: boolean
}

const FADE_SIZE = '16px'

/**
 * レールのスクロール状態に合わせて、上下のフェードを出し入れする。
 * 一番上では上を出さず、一番下では下を出さない（iOS のスクロール端と同じ）。
 * material の rail が shadow CSS で持つトップアプリバー用の 44px も、ここで打ち消す。
 */
export function useNavigationRail() {
    const wrapRef = useRef<HTMLDivElement | null>(null)
    const [fade, setFade] = useState<RailFade>({ top: false, bottom: false })

    useEffect(() => {
        const rail = wrapRef.current?.querySelector('m-navigation-rail')
        const shadow = rail?.shadowRoot
        const nav = shadow?.querySelector('nav')
        if (!shadow || !nav || typeof CSSStyleSheet === 'undefined') return

        const sheet = new CSSStyleSheet()
        sheet.replaceSync('.mtrl-navigation-rail { padding-block-start: 0; }')
        const previous = shadow.adoptedStyleSheets
        shadow.adoptedStyleSheets = [...previous, sheet]

        const update = () => {
            const top = nav.scrollTop > 1
            const bottom = nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1
            setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }))
        }

        update()
        nav.addEventListener('scroll', update, { passive: true })
        const observer = new ResizeObserver(update)
        observer.observe(nav)
        return () => {
            nav.removeEventListener('scroll', update)
            observer.disconnect()
            shadow.adoptedStyleSheets = previous
        }
    }, [])

    const mask = `linear-gradient(to bottom, ${
        fade.top ? `transparent, black ${FADE_SIZE}` : `black 0 ${FADE_SIZE}`
    }, ${
        fade.bottom
            ? `black calc(100% - ${FADE_SIZE}), transparent`
            : `black calc(100% - ${FADE_SIZE}) 100%`
    })`

    return { wrapRef, mask }
}
