import { getProducts } from '~/features/product/api/get-products'
import type { ProductCategory } from '~/features/product/model/product'

export function useProducts(category?: ProductCategory) {
    return { products: getProducts(category), loading: false, error: '' }
}
