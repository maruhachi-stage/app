import type { Product } from '~/features/product/model/product'

/** 映画グッズ。 */
export const goods: Product[] = [
    {
        id: 'night-stand',
        name: 'ナイトシティ アクリルスタンド',
        category: 'goods',
        price: 1800,
        description: '作品ビジュアルを飾れる、透明感のある卓上アクリルスタンド。',
        imageUrl: '/images/products/night-stand.webp',
        movieTitle: 'ナイトシティ・エコー',
        isNew: true,
        optionGroups: [
            {
                id: 'design',
                name: 'デザイン',
                required: true,
                options: [
                    { id: 'hero', label: '主人公' },
                    { id: 'poster', label: 'ポスタービジュアル' },
                ],
            },
        ],
    },
    {
        id: 'moon-file-set',
        name: 'ムーンライト クリアファイルセット',
        category: 'goods',
        price: 600,
        description: 'ポスターアートをまとめた劇場限定の2枚組ファイル。',
        imageUrl: '/images/products/moon-file-set.webp',
        movieTitle: 'ナイトシティ・エコー',
    },
    {
        id: 'black-poster',
        name: 'ティザーポスター B3',
        category: 'goods',
        price: 900,
        description: 'ロビー掲出を意識した、深い色味のB3ポスター。',
        imageUrl: '/images/products/black-poster.webp',
        movieTitle: '深夜上映コレクション',
    },
    {
        id: 'premiere-ticket-holder',
        name: 'プレミアチケットホルダー',
        category: 'goods',
        price: 1200,
        description: '半券と特典カードを一緒に保管できるホルダー。',
        imageUrl: '/images/products/premiere-ticket-holder.webp',
        movieTitle: 'HAL Cinema',
    },
    {
        id: 'storyboard-book',
        name: 'ミニアートブック',
        category: 'goods',
        price: 2400,
        description: 'キービジュアルとコンセプト案を収録した小冊子。',
        imageUrl: '/images/products/storyboard-book.webp',
        movieTitle: 'ナイトシティ・エコー',
        isSoldOut: true,
    },
    {
        id: 'screen-pin',
        name: 'スクリーンピンズ',
        category: 'goods',
        price: 750,
        description: 'シネマロゴを型取った小ぶりなメタルピンズ。',
        imageUrl: '/images/products/screen-pin.webp',
        movieTitle: 'HAL Cinema',
    },
]
