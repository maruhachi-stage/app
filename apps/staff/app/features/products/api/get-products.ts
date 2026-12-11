import { products } from '~/features/products/mock/data'
export async function getProducts() {
    return Promise.resolve(products)
}
