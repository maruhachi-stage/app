import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { AdminHeader } from '~/components/ui/AdminHeader'
import { ThemeModeSelect } from '~/components/ui/ThemeModeSelect'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { FIXED_THEME_MODE, useThemeMode } from '~/providers/theme'

/**
 * ログイン後の共通レイアウト。
 * 表示前に `/staff/auth/me` でセッションを確認し、未認証ならログイン画面へ戻す。
 */
export default function StaffRoute() {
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
            <div className="admin-layout">
                <AdminHeader />
                <main className="admin-layout__main">
                    <p className="text-sm font-bold text-admin-muted-foreground">
                        認証情報を確認しています…
                    </p>
                </main>
            </div>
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
