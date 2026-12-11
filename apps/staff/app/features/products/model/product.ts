/** 物販商品と在庫。 */

export type Product = {
    code: string
    name: string
    category: string
    price: string
    unit: string
    stock: number
    reorder: number
    status: '在庫あり' | '要発注' | '在庫切れ'
}
