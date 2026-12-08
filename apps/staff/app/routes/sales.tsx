import type { Route } from './+types/sales'
import { SalesPage } from '~/features/sales/pages/SalesPage'
export function meta(_: Route.MetaArgs) {
    return [{ title: '売上管理 | マルハチステージ' }]
}
export default function SalesPageRoute() {
    return <SalesPage />
}
