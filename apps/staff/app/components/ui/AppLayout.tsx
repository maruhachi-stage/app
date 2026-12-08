import { Outlet, useNavigate } from 'react-router'
import { AdminHeader } from '~/components/ui/AdminHeader'
import { ThemeModeSelect } from '~/components/ui/ThemeModeSelect'
import { FIXED_THEME_MODE } from '~/config/theme'
import type { AuthenticatedStaff } from '~/features/auth'
import { MOCK_STAFF } from '~/features/auth/mock/staff'
import { useThemeMode } from '~/providers/ThemeProvider'

export type AppLayoutContext = { staff: AuthenticatedStaff }

/**
 * ログイン後の共通レイアウト。
 * モックのためログイン確認の API は呼ばず、ダミーのユーザーを表示する。
 */
export function AppLayout() {
    const navigate = useNavigate()
    const { mode, setMode } = useThemeMode()
    const staff = MOCK_STAFF

    return (
        <div className="admin-layout">
            <AdminHeader>
                {!FIXED_THEME_MODE && <ThemeModeSelect mode={mode} onChange={setMode} />}
                <span className="hidden text-sm text-admin-muted-foreground sm:block">
                    {staff.displayName}（{staff.role.name}）
                </span>
                <button
                    type="button"
                    onClick={() => navigate('/login', { replace: true })}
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
