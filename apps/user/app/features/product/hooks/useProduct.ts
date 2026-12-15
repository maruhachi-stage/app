import { getProduct } from '~/features/product/api/get-products'

export function useProduct(productId?: string) {
    if (!productId) return { product: null, loading: false, error: '商品が指定されていません' }
    const product = getProduct(productId)
    return { product, loading: false, error: product ? '' : '商品が見つかりません' }
}
