import type { Route } from './+types/screen-schedules'
import { dates, slots } from '~/features/schedules/mock/data'
import { SchedulesPage } from '~/features/schedules/pages/SchedulesPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: 'スクリーン予定管理 | マルハチステージ' }]
}
export default function SchedulesPageRoute() {
    return <SchedulesPage dates={dates} slots={slots} />
}
