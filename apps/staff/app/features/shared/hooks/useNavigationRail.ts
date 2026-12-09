import { useEffect, useRef, useState } from 'react'

type RailFade = {
    top: boolean
    bottom: boolean
}

const FADE_SIZE = '16px'

/** 区切り線の上の余白。開閉に関係なく同じ値を使う。 */
const SEPARATOR_GAP = 14

/** 区切り線の左右の余白。左寄せのまま、左右を均等にする。 */
const SEPARATOR_INSET = 26

/** レールに流し込むスタイル。区切り線があるときだけ、そのぶんを足す。 */
function railStyles(separatorKey?: string): string {
    const base = [
        '.mtrl-navigation-rail { padding-block-start: 0; }',
        '.mtrl-navigation-rail:not(.mtrl-navigation-rail--expanded) .mtrl-navigation-rail__label { left: 8px; inline-size: 80px; font-size: 11px; letter-spacing: 0; }',
    ].join('\n')
    if (!separatorKey) return base

    const target = `.mtrl-navigation-rail__item[data-id="${separatorKey}"]`
    return [
        base,
        `${target} { position: relative; margin-top: ${SEPARATOR_GAP}px; }`,
        `${target}::before { content: ''; position: absolute; left: ${SEPARATOR_INSET}px; right: ${SEPARATOR_INSET}px; top: -${SEPARATOR_GAP / 2}px; height: 1px; background: rgba(241, 243, 246, 0.18); }`,
    ].join('\n')
}

/**
 * レールのスクロール状態に合わせて、上下のフェードを出し入れする。
 * 一番上では上を出さず、一番下では下を出さない（iOS のスクロール端と同じ）。
 * material の rail が shadow CSS で持つトップアプリバー用の 44px も、ここで打ち消す。
 *
 * `separatorKey` を渡すと、その項目の前に区切り線を出す。項目自体が
 * 権限で消えるときは、区切り線も一緒に消える。
 */
export function useNavigationRail(separatorKey?: string) {
    const wrapRef = useRef<HTMLDivElement | null>(null)
    const [fade, setFade] = useState<RailFade>({ top: false, bottom: false })

    useEffect(() => {
        const rail = wrapRef.current?.querySelector('m-navigation-rail')
        const shadow = rail?.shadowRoot
        const nav = shadow?.querySelector('nav')
        if (!shadow || !nav || typeof CSSStyleSheet === 'undefined') return

        const sheet = new CSSStyleSheet()
        sheet.replaceSync(railStyles(separatorKey))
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
    }, [separatorKey])

    const mask = `linear-gradient(to bottom, ${
        fade.top ? `transparent, black ${FADE_SIZE}` : `black 0 ${FADE_SIZE}`
    }, ${
        fade.bottom
            ? `black calc(100% - ${FADE_SIZE}), transparent`
            : `black calc(100% - ${FADE_SIZE}) 100%`
    })`

    return { wrapRef, mask }
}
