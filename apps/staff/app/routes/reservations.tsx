import type { Route } from './+types/reservations'
import { ReservationsPage } from '~/features/reservations/pages/ReservationsPage'
export function meta(_: Route.MetaArgs) {
    return [{ title: '予約管理 | マルハチステージ' }]
}
export default function ReservationsPageRoute() {
    return <ReservationsPage />
}
