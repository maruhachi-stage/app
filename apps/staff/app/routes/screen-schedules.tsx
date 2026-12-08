import type { Route } from './+types/screen-schedules'
import { SchedulesPage } from '~/features/schedules/pages/SchedulesPage'
export function meta(_: Route.MetaArgs) {
    return [{ title: 'スクリーン予定管理 | マルハチステージ' }]
}
export default function SchedulesPageRoute() {
    return <SchedulesPage />
}
