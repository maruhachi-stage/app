import { products } from '~/features/product/mock/products'
import type { Product, ProductCategory } from '~/features/product/model/product'

export function getProducts(category?: ProductCategory): Product[] {
    return category ? products.filter((product) => product.category === category) : products
}

export function getProduct(productId: string): Product | null {
    return products.find((product) => product.id === productId) ?? null
}
