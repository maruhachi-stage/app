import type { Route } from './+types/merchandise'
import { products } from '~/features/products/mock/data'
import { ProductsPage } from '~/features/products/pages/ProductsPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: '物販 | マルハチステージ' }]
}
export default function MerchandisePageRoute() {
    return <ProductsPage products={products} />
}
