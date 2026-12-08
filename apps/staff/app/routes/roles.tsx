import type { Route } from './+types/roles'
import { RolesPage } from '~/features/roles/pages/RolesPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: 'ロール管理 | maruhachi 管理画面' }]
}

export default function RolesRoute() {
    return <RolesPage />
}
