import { createContext, useContext } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

/**
 * Figma の管理画面はダークテーマだけなので、当面はダークに固定する。
 * `null` にするとヘッダーのテーマ切り替えが表示され、利用者の選択（localStorage）に戻る。
 */
export const FIXED_THEME_MODE: ThemeMode | null = 'dark'

export const THEME_STORAGE_KEY = 'staff-theme-mode'

export type ThemeContextValue = {
    mode: ThemeMode
    setMode: (mode: ThemeMode) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useThemeMode() {
    const context = useContext(ThemeContext)
    if (!context) throw new Error('useThemeMode must be used within ThemeProvider')
    return context
}
