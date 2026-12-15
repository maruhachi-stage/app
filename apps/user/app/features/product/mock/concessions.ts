import type { Product } from '~/features/product/model/product'

/** フード・ドリンク・セット。 */
export const concessions: Product[] = [
    {
        id: 'salt-popcorn',
        name: 'シアターポップコーン',
        category: 'food',
        price: 700,
        description: '上映前の定番。香ばしい塩バター仕立て。',
        imageUrl: '/images/products/salt-popcorn.webp',
        isNew: true,
        optionGroups: [
            {
                id: 'flavor',
                name: '味',
                required: true,
                options: [
                    { id: 'salt', label: '塩バター' },
                    { id: 'cheese', label: 'チーズ', priceDelta: 80 },
                    { id: 'mix', label: '塩バター&キャラメル', priceDelta: 120 },
                ],
            },
            {
                id: 'size',
                name: 'サイズ',
                required: true,
                options: [
                    { id: 'm', label: 'M' },
                    { id: 'l', label: 'L', priceDelta: 180 },
                ],
            },
        ],
        notes: ['レジ受け取り', 'アレルギー: 乳成分'],
    },
    {
        id: 'caramel-popcorn',
        name: 'キャラメルポップコーン',
        category: 'food',
        price: 820,
        description: '別添えソースで食感を残した甘いポップコーン。',
        imageUrl: '/images/products/caramel-popcorn.webp',
        optionGroups: [
            {
                id: 'size',
                name: 'サイズ',
                required: true,
                options: [
                    { id: 'm', label: 'M' },
                    { id: 'l', label: 'L', priceDelta: 180 },
                ],
            },
            {
                id: 'topping',
                name: 'トッピング',
                options: [
                    { id: 'none', label: 'なし' },
                    { id: 'almond', label: 'クラッシュアーモンド', priceDelta: 120 },
                ],
            },
        ],
        notes: ['アレルギー: 乳成分・アーモンド'],
    },
    {
        id: 'cola-duo',
        name: 'クラフトコーラ',
        category: 'drink',
        price: 420,
        description: '氷感を残した劇場サイズのコールドドリンク。',
        imageUrl: '/images/products/cola-duo.webp',
        optionGroups: [
            {
                id: 'size',
                name: 'サイズ',
                required: true,
                options: [
                    { id: 'm', label: 'M' },
                    { id: 'l', label: 'L', priceDelta: 120 },
                ],
            },
            {
                id: 'ice',
                name: '氷',
                required: true,
                options: [
                    { id: 'normal', label: '通常' },
                    { id: 'less', label: '少なめ' },
                    { id: 'none', label: 'なし' },
                ],
            },
        ],
    },
    {
        id: 'berry-soda',
        name: 'ベリーソーダ',
        category: 'drink',
        price: 460,
        description: '赤い果実の香りが立つ炭酸ドリンク。',
        imageUrl: '/images/products/berry-soda.webp',
        optionGroups: [
            {
                id: 'size',
                name: 'サイズ',
                required: true,
                options: [
                    { id: 'm', label: 'M' },
                    { id: 'l', label: 'L', priceDelta: 120 },
                ],
            },
        ],
    },
    {
        id: 'popcorn-drink-set',
        name: 'ポップコーンセット',
        category: 'set',
        price: 1080,
        description: 'ポップコーンとドリンクをまとめた上映前セット。',
        imageUrl: '/images/products/popcorn-drink-set.webp',
        optionGroups: [
            {
                id: 'popcorn',
                name: 'ポップコーンの味',
                required: true,
                options: [
                    { id: 'salt', label: '塩バター' },
                    { id: 'caramel', label: 'キャラメル', priceDelta: 80 },
                ],
            },
            {
                id: 'drink',
                name: 'ドリンク',
                required: true,
                options: [
                    { id: 'cola', label: 'クラフトコーラ' },
                    { id: 'berry', label: 'ベリーソーダ', priceDelta: 40 },
                    { id: 'tea', label: 'アイスティー' },
                ],
            },
        ],
        notes: ['セットは映画開始5分前までの受け取りがおすすめです'],
    },
    {
        id: 'pair-drink-set',
        name: 'ペアドリンクセット',
        category: 'set',
        price: 780,
        description: '2人で選べるドリンクのペアオーダー。',
        imageUrl: '/images/products/pair-drink-set.webp',
        isSoldOut: true,
    },
]
