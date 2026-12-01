import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { AdminHeader } from '~/components/ui/AdminHeader'
import { ThemeModeSelect } from '~/components/ui/ThemeModeSelect'
import { FIXED_THEME_MODE } from '~/config/theme'
import type { AuthenticatedStaff } from '~/features/auth'
import { useStaffAuth } from '~/hooks/useStaffAuth'
import { useThemeMode } from '~/providers/ThemeProvider'

export type AppLayoutContext = { staff: AuthenticatedStaff }

export function AppLayout() {
    const navigate = useNavigate()
    const { mode, setMode } = useThemeMode()
    const { staff, loading, refresh, logout } = useStaffAuth()

    useEffect(() => {
        void refresh().then((current) => {
            if (!current) navigate('/login', { replace: true })
        })
    }, [navigate, refresh])

    async function handleLogout() {
        await logout()
        navigate('/login', { replace: true })
    }

    if (loading || !staff) {
        return (
            <main className="grid min-h-dvh place-items-center bg-admin-canvas text-sm font-bold text-admin-muted-foreground">
                認証情報を確認しています…
            </main>
        )
    }

    return (
        <div className="admin-layout">
            <AdminHeader>
                {!FIXED_THEME_MODE && <ThemeModeSelect mode={mode} onChange={setMode} />}
                <span className="hidden text-sm text-admin-muted-foreground sm:block">
                    {staff.displayName}（{staff.role.name}）
                </span>
                <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="primary-button h-8 px-3.5 text-xs"
                >
                    ログアウト
                </button>
            </AdminHeader>
            <main className="admin-layout__main">
                <Outlet context={{ staff } satisfies AppLayoutContext} />
            </main>
        </div>
    )
}
