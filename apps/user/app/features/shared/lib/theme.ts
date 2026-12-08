import { createContext, useContext, useState } from 'react'

export type Theme = 'dark' | 'light'

const THEME_STORAGE_KEY = 'theme'

type ThemeContextValue = {
    theme: Theme
    setTheme: (theme: Theme) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

function readStoredTheme(): Theme {
    if (typeof window === 'undefined') return 'dark'
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
}

export function useTheme() {
    const [theme, setTheme] = useState<Theme>(readStoredTheme)

    const updateTheme = (newTheme: Theme) => {
        setTheme(newTheme)
        localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    }

    return { theme, setTheme: updateTheme }
}

export function useThemeContext() {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error('useThemeContext must be used within ThemeContext.Provider')
    }
    return context
}
