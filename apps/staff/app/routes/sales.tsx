import type { Route } from './+types/sales'
import { categorySales, dailySales, workSales } from '~/features/sales/mock/data'
import { SalesPage } from '~/features/sales/pages/SalesPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: '売上管理 | マルハチステージ' }]
}
export default function SalesPageRoute() {
    return <SalesPage dailySales={dailySales} workSales={workSales} categorySales={categorySales} />
}
