import { createContext, useContext, useEffect } from 'react'
import { useLocation } from 'react-router'

export type PageTitleValue = {
    path: string
    title: string
}

export const PageTitleContext = createContext<(value: PageTitleValue) => void>(() => {})

/**
 * ページの見出しを AppShell の AppBar に登録する。
 * パスも一緒に持つことで、見出しのない画面へ移ったときに古いタイトルを残さない。
 */
export function usePageTitle(title: string) {
    const setPageTitle = useContext(PageTitleContext)
    const { pathname } = useLocation()

    useEffect(() => {
        setPageTitle({ path: pathname, title })
    }, [setPageTitle, pathname, title])
}
