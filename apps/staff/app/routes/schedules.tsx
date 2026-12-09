import type { Route } from './+types/schedules'
import { dates, slots } from '~/features/schedules/mock/data'
import { SchedulesPage } from '~/features/schedules/pages/SchedulesPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: 'スケジュール | マルハチステージ' }]
}
export default function SchedulesPageRoute() {
    return <SchedulesPage dates={dates} slots={slots} />
}
