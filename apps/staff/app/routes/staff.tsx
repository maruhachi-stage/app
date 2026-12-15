import { LoadingIndicator } from 'material/react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { AppShell } from '~/features/shared/components/AppShell'

/**
 * ログイン後の共通フレーム。表示前に `/staff/auth/me` でセッションを確認し、
 * 未認証ならログイン画面へ戻す。
 */
export default function StaffRoute() {
    const navigate = useNavigate()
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
            <div className="grid min-h-dvh place-items-center bg-admin-canvas">
                <LoadingIndicator size={32} aria-label="認証情報を確認中" />
            </div>
        )
    }

    return <AppShell staff={staff} onLogout={() => void handleLogout()} />
}
