import { useCallback, useState } from 'react'

/**
 * アカウントメニューの開閉。アンカー要素と選択結果の扱いをここに閉じ込める。
 */
export function useAccountMenu(onLogout: () => void) {
    const [open, setOpen] = useState(false)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)

    const openMenu = useCallback(() => setOpen(true), [])
    const closeMenu = useCallback(() => setOpen(false), [])
    const handleSelect = useCallback(
        (value: string) => {
            if (value === 'logout') onLogout()
        },
        [onLogout],
    )

    return { open, anchor, setAnchor, openMenu, closeMenu, handleSelect }
}
