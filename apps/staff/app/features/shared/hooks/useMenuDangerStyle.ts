import { useEffect, type RefObject } from 'react'
import { DANGER_MENU_ITEM_CSS } from '~/features/shared/model/menu-appearance'

/**
 * メニューの shadow DOM に、最後の項目（削除）をエラー色にするスタイルを差し込む。
 * メニューが開くたびに中身が作り直されても効くよう、消えていたら差し直す。
 */
export function useMenuDangerStyle(ref: RefObject<Element | null>): void {
    useEffect(() => {
        const host = ref.current
        if (!host) return
        const style = document.createElement('style')
        style.textContent = DANGER_MENU_ITEM_CSS
        const attach = (): boolean => {
            const root = host.shadowRoot
            if (!root) return false
            if (!style.isConnected) root.append(style)
            return true
        }
        if (!attach()) {
            const frame = requestAnimationFrame(() => void attach())
            return () => cancelAnimationFrame(frame)
        }
        const observer = new MutationObserver(() => void attach())
        observer.observe(host.shadowRoot as ShadowRoot, { childList: true })
        return () => {
            observer.disconnect()
            style.remove()
        }
    }, [ref])
}
