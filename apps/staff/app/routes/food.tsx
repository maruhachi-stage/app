import type { Route } from './+types/food'
import { products } from '~/features/products/mock/data'
import { ProductsPage } from '~/features/products/pages/ProductsPage'

const foodProducts = products.filter(
    (product) => product.category === 'フード' || product.category === 'ドリンク',
)

export function meta(): Route.MetaDescriptors {
    return [{ title: '飲食 | マルハチステージ' }]
}

export default function FoodRoute() {
    return <ProductsPage products={foodProducts} title="飲食" categories={['フード', 'ドリンク']} />
}
