import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
    FIXED_THEME_MODE,
    THEME_STORAGE_KEY,
    ThemeContext,
    type ThemeMode,
} from '~/providers/theme'

/** 初回 mount 時のテーマを決める。保存値は mount 時に一度だけ読む。 */
function resolveInitialMode(): ThemeMode {
    if (FIXED_THEME_MODE) return FIXED_THEME_MODE
    if (typeof window === 'undefined') return 'system'
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    // mount 時のモードは onChange の判定にだけ使うので、変わらない state として保持する
    const [initialMode] = useState<ThemeMode>(resolveInitialMode)
    const [mode, setModeState] = useState<ThemeMode>(initialMode)
    const apply = useCallback((nextMode: ThemeMode) => {
        const dark =
            nextMode === 'dark' ||
            (nextMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
        document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }, [])

    useEffect(() => {
        apply(initialMode)
        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const onChange = () => {
            if (initialMode === 'system') apply('system')
        }
        media.addEventListener('change', onChange)
        return () => media.removeEventListener('change', onChange)
    }, [apply, initialMode])

    const setMode = useCallback(
        (nextMode: ThemeMode) => {
            setModeState(nextMode)
            window.localStorage.setItem(THEME_STORAGE_KEY, nextMode)
            apply(nextMode)
        },
        [apply],
    )

    return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>
}
