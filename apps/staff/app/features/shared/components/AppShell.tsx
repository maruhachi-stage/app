import 'material/styles/base'
import { useCallback, useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'
import { Sidebar } from '~/features/shared/components/Sidebar'
import { findNavItemByKey, findNavItemByPath } from '~/features/shared/model/nav'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { useSidebarExpanded } from '~/features/shared/hooks/useSidebarExpanded'

/**
 * スタッフ画面の共通フレーム。左ナビは左端・上端・下端に密着し、本文は
 * 右端・下端に密着させて左上だけ角丸にする。中身は Outlet に描画される。
 *
 * 現在地は左ナビの選択状態と本文の見出しで示すため、固定ヘッダーは置かない。
 * 本文を全高で使えるぶん、上を覆わず広く見える。
 */
export function AppShell({ staff, onLogout }: { staff: AuthenticatedStaff; onLogout: () => void }) {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { expanded, toggle } = useSidebarExpanded()
    const current = findNavItemByPath(pathname)
    const mainRef = useRef<HTMLElement | null>(null)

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
            <div className="relative mt-2 flex h-[calc(100dvh-0.5rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-tl-m3-xl bg-[linear-gradient(180deg,#1a1f29_0%,#11141b_100%)]">
                <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-8">
                    <Outlet context={{ staff } satisfies AppLayoutContext} />
                </main>
            </div>
        </div>
    )
}
