import { ProductDetailPage } from '~/features/product/components/ProductDetailPage'

export function meta() {
    return [
        { title: 'グッズ詳細 | 丸八ステージ' },
        { name: 'description', content: '丸八ステージの映画グッズ詳細' },
    ]
}

export default function GoodsProductDetail() {
    return <ProductDetailPage scope="goods" />
}
