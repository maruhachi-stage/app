import { products } from '~/features/inventory/mock/data'
export async function getProducts() {
    return Promise.resolve(products)
}
