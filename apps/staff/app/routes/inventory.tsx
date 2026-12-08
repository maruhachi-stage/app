import type { Route } from './+types/inventory'
import { products } from '~/features/inventory/mock/data'
import { InventoryPage } from '~/features/inventory/pages/InventoryPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: '物販在庫 | マルハチステージ' }]
}
export default function InventoryPageRoute() {
    return <InventoryPage products={products} />
}
