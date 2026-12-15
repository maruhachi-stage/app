import { concessions } from '~/features/product/mock/concessions'
import { goods } from '~/features/product/mock/goods'
import type { Product } from '~/features/product/model/product'

/**
 * ショップに表示する商品。DB と API を持たないため、表示内容はここに固定で持つ。
 * 画像は R2 の `products/` 配下を API Worker の `/images/*` 経由で表示する。
 */
export const products: Product[] = [...goods, ...concessions]
