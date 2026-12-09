import 'material/styles/base'
import { useCallback } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { ThemeModeSelect } from '~/components/ui/ThemeModeSelect'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'
import { Sidebar } from '~/features/shared/components/Sidebar'
import { findNavItemByKey, findNavItemByPath } from '~/features/shared/model/nav'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { useSidebarExpanded } from '~/features/shared/hooks/useSidebarExpanded'
import { FIXED_THEME_MODE, useThemeMode } from '~/providers/theme'

/**
 * スタッフ画面の共通フレーム。左ナビは左端・上端・下端に密着し、本文は
 * 右端・下端に密着させて左上だけ角丸にする。中身は Outlet に描画される。
 */
export function AppShell({ staff, onLogout }: { staff: AuthenticatedStaff; onLogout: () => void }) {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { mode, setMode } = useThemeMode()
    const { expanded, toggle } = useSidebarExpanded()
    const current = findNavItemByPath(pathname)

    const handleSelect = useCallback(
        (key: string) => {
            const item = findNavItemByKey(key)
            if (item) void navigate(item.path)
        },
        [navigate],
    )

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
            <div className="mt-2 flex h-[calc(100dvh-0.5rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-tl-3xl bg-[linear-gradient(180deg,#1a1f29_0%,transparent_100%)]">
                <header className="relative flex min-h-16 flex-none items-center gap-3 px-5 after:absolute after:inset-x-5 after:bottom-0 after:h-px after:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)] after:content-['']">
                    <p className="flex-1 truncate text-lg font-black">
                        {current?.label ?? 'マルハチステージ'}
                    </p>
                    {!FIXED_THEME_MODE && <ThemeModeSelect mode={mode} onChange={setMode} />}
                </header>
                <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-8">
                    <Outlet context={{ staff } satisfies AppLayoutContext} />
                </main>
            </div>
        </div>
    )
}
