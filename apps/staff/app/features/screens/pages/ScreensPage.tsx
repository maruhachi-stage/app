import editIcon from '@material-symbols/svg-400/outlined/edit.svg?raw'
import refreshIcon from '@material-symbols/svg-400/outlined/refresh.svg?raw'
import { Button } from 'material/react'
import { FiGrid } from 'react-icons/fi'
import { useOutletContext } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import type { AppLayoutContext } from '~/features/shared/model/app-layout'
import { can, STAFF_PERMISSIONS } from '~/features/auth/model/staff'
import { useScreens } from '~/features/screens/hooks/useScreens'
import { AppCard } from '~/features/shared/components/AppCard'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import type { StaffScreen } from '~/features/shared/model/staff-screen'

const sizes: Record<StaffScreen['size'], string> = { large: '大', medium: '中', small: '小' }

export function ScreensPage() {
    const { staff } = useOutletContext<AppLayoutContext>()
    const canEdit = can(staff, STAFF_PERMISSIONS.contentWrite)
    const { screens, loading, error, reload } = useScreens()
    if (loading) return <LoadingMessage />
    if (error) return <ErrorMessage message={error} onRetry={reload} />
    return (
        <div className="space-y-5">
            <PageHeader
                title="スクリーン・座席"
                description="スクリーンごとの座席レイアウトを確認します。"
                actions={
                    <Button variant="outlined" icon={iconMarkup(refreshIcon)} onClick={reload}>
                        更新
                    </Button>
                }
            />
            <AppCard className="p-2">
                {screens.length === 0 ? (
                    <p className="px-3 py-8 text-sm font-bold text-admin-muted-foreground">
                        スクリーンが登録されていません。
                    </p>
                ) : (
                    <div className="space-y-1">
                        {screens.map((screen) => (
                            <Row key={screen.id} screen={screen} canEdit={canEdit} />
                        ))}
                    </div>
                )}
            </AppCard>
        </div>
    )
}

function Row({ screen, canEdit }: { screen: StaffScreen; canEdit: boolean }) {
    return (
        <div className="grid gap-3 rounded-m3-md px-3 py-3 transition-colors hover:bg-[color:var(--mtrl-sys-color-surface-container-high)] md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="flex gap-3">
                <span className="grid size-9 place-items-center rounded-m3-md bg-[color:var(--mtrl-sys-color-surface-container-high)] text-admin-muted-foreground">
                    <FiGrid />
                </span>
                <div>
                    <p className="font-black">
                        {screen.name}{' '}
                        <span className="ml-2 text-xs text-admin-muted-foreground">
                            {sizes[screen.size]}サイズ
                        </span>
                    </p>
                    <p className="mt-1 text-xs font-bold text-admin-muted-foreground">
                        座席 {screen.seatCount}/{screen.totalSeats} / 比率{' '}
                        {screen.aspectRatio ?? '-'} / Layout ID {screen.layoutId ?? '-'}
                    </p>
                </div>
            </div>
            <Button variant="outlined" icon={iconMarkup(editIcon)} disabled={!canEdit}>
                座席を編集
            </Button>
        </div>
    )
}
