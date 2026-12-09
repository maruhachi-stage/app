import type { Route } from './+types/reservations'
import { reservations } from '~/features/reservations/mock/data'
import { ReservationsPage } from '~/features/reservations/pages/ReservationsPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: '予約管理 | マルハチステージ' }]
}
export default function ReservationsPageRoute() {
    return <ReservationsPage reservations={reservations} />
}
