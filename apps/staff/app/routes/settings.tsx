import type { Route } from './+types/settings'
import { SettingsPage } from '~/features/settings/pages/SettingsPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: '設定 | maruhachi 管理画面' }]
}

export default function SettingsRoute() {
    return <SettingsPage />
}
