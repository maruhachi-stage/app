import { ProductDetailPage } from '~/features/product/components/ProductDetailPage'

export function meta() {
    return [
        { title: '商品詳細 | 丸八ステージ' },
        { name: 'description', content: '丸八ステージのフード・ドリンク商品詳細' },
    ]
}

export default function ShopProductDetail() {
    return <ProductDetailPage scope="shop" />
}
