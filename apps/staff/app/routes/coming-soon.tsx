import type { Route } from './+types/coming-soon'
import { findMenuItem } from '~/features/shared/model/menu'
import { ComingSoonPage } from '~/features/home/pages/ComingSoonPage'

export function meta({ params }: Route.MetaArgs) {
    const label = findMenuItem(params.menuKey)?.label ?? '準備中'
    return [{ title: `${label} | maruhachi 管理画面` }]
}

export default function ComingSoonRoute({ params }: Route.ComponentProps) {
    return <ComingSoonPage menuKey={params.menuKey} />
}
