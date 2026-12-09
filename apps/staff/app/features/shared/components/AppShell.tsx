import 'material/styles/base'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { PageTitleContext, type PageTitleValue } from '~/components/ui/PageTitle'
import { ThemeModeSelect } from '~/components/ui/ThemeModeSelect'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'
import { AppBarHeader } from '~/features/shared/components/AppBarHeader'
import { Sidebar } from '~/features/shared/components/Sidebar'
import { findNavItemByKey, findNavItemByPath } from '~/features/shared/model/nav'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { useSidebarExpanded } from '~/features/shared/hooks/useSidebarExpanded'
import { FIXED_THEME_MODE, useThemeMode } from '~/providers/theme'

/**
 * スタッフ画面の共通フレーム。左ナビは左端・上端・下端に密着し、本文は
 * 右端・下端に密着させて左上だけ角丸にする。中身は Outlet に描画される。
 *
 * 本文のタイトルはページの PageHeader が登録し、AppBar が大きな見出しとして表示する。
 * 本文をスクロールすると AppBar が小さなヘッダーに圧縮される。
 */
export function AppShell({ staff, onLogout }: { staff: AuthenticatedStaff; onLogout: () => void }) {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { mode, setMode } = useThemeMode()
    const { expanded, toggle } = useSidebarExpanded()
    const current = findNavItemByPath(pathname)
    const [pageTitle, setPageTitle] = useState<PageTitleValue>({ path: '', title: '' })
    const mainRef = useRef<HTMLElement | null>(null)

    const title = pageTitle.path === pathname ? pageTitle.title : ''

    const handleSelect = useCallback(
        (key: string) => {
            const item = findNavItemByKey(key)
            if (item) void navigate(item.path)
        },
        [navigate],
    )

    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0 })
    }, [pathname])

    return (
        <PageTitleContext.Provider value={setPageTitle}>
            <div
                className="flex h-dvh overflow-hidden bg-[linear-gradient(160deg,var(--admin-canvas)_0%,transparent_60%)]"
                data-theme-mode="dark"
            >
                <Sidebar
                    staff={staff}
                    expanded={expanded}
                    currentKey={current?.key ?? null}
                    onSelect={handleSelect}
                    onToggle={toggle}
                    onLogout={onLogout}
                />
                <div className="relative mt-2 flex h-[calc(100dvh-0.5rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-tl-3xl bg-[linear-gradient(180deg,#1a1f29_0%,transparent_100%)]">
                    <AppBarHeader
                        title={title || current?.label || ''}
                        mainRef={mainRef}
                        trailing={
                            !FIXED_THEME_MODE ? (
                                <ThemeModeSelect mode={mode} onChange={setMode} />
                            ) : undefined
                        }
                    />
                    <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto px-5 pt-20 pb-8">
                        <Outlet context={{ staff } satisfies AppLayoutContext} />
                    </main>
                </div>
            </div>
        </PageTitleContext.Provider>
    )
}
