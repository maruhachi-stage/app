import refreshIcon from '@material-symbols/svg-400/outlined/refresh.svg?raw'
import { Button } from 'material/react'
import type { ReactNode } from 'react'
import { FiGrid, FiMonitor, FiShield } from 'react-icons/fi'
import { useNavigate, useOutletContext } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { useDashboard } from '~/features/dashboard/hooks/useDashboard'
import { AppCard } from '~/features/shared/components/AppCard'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { iconMarkup } from '~/features/shared/model/icon-markup'

export function DashboardPage() {
    const { staff } = useOutletContext<AppLayoutContext>()
    const navigate = useNavigate()
    const { overview, loading, error, reload } = useDashboard()
    if (loading) return <LoadingMessage />
    if (error) return <ErrorMessage message={error} onRetry={reload} />
    if (!overview) return null
    const layouts = overview.screens.items.filter((x) => x.layoutId !== null).length
    return (
        <div className="space-y-5">
            <PageHeader title="ダッシュボード" description="管理情報の概要を確認します" />
            <div className="grid gap-3 md:grid-cols-3">
                <Metric
                    label="スクリーン"
                    value={`${overview.screens.total}館`}
                    detail={`${overview.screens.seats}席を設定`}
                    icon={<FiMonitor />}
                />
                <Metric
                    label="座席レイアウト"
                    value={`${layouts}件`}
                    detail="公開中レイアウト"
                    icon={<FiGrid />}
                />
                <Metric
                    label="ロール"
                    value={staff.role.name}
                    detail="メールOTPで保護されたセッション"
                    icon={<FiShield />}
                />
            </div>
            <AppCard>
                <h2 className="text-lg font-black">座席レイアウト管理</h2>
                <p className="mt-1 text-sm font-bold text-admin-muted-foreground">
                    スクリーンごとの座席レイアウトを確認できます。編集機能はまだ提供していません。
                </p>
                <Button variant="tonal" className="mt-4" onClick={() => navigate('/screens')}>
                    座席レイアウトを開く
                </Button>
            </AppCard>
            <div>
                <Button variant="outlined" icon={iconMarkup(refreshIcon)} onClick={reload}>
                    最新状態に更新
                </Button>
            </div>
        </div>
    )
}
function Metric({
    label,
    value,
    detail,
    icon,
}: {
    label: string
    value: string
    detail: string
    icon: ReactNode
}) {
    return (
        <AppCard>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-black tracking-wider text-admin-muted-foreground">
                        {label}
                    </p>
                    <p className="mt-3 text-3xl font-black">{value}</p>
                    <p className="mt-2 text-sm font-bold text-admin-muted-foreground">{detail}</p>
                </div>
                <span className="grid size-10 place-items-center rounded-m3-md bg-[color:var(--mtrl-sys-color-surface-container-highest)] text-[color:var(--mtrl-sys-color-primary)]">
                    {icon}
                </span>
            </div>
        </AppCard>
    )
}
