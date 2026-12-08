import { useEffect, useState } from 'react'
import type { Product, ProductCategory } from '~/features/product/domain/product'
import { apiFetch, ApiError } from '~/lib/api-client'

// 読み込み済みの結果と、どのリクエストに対する結果かを保持する。
// loading / error / data はこの key との一致から導出し、effect 内での同期的な setState を避ける。
type Loaded<T> = {
    key: string
    data: T
    error: string
}

export function useProducts(category?: ProductCategory) {
    const key = category ?? ''
    const [loaded, setLoaded] = useState<Loaded<Product[]> | null>(null)
    const current = loaded?.key === key ? loaded : null
    const loading = current === null

    useEffect(() => {
        const params = new URLSearchParams()
        if (category) params.set('category', category)
        const query = params.toString()
        apiFetch<{ items: Product[] }>(`/products${query ? `?${query}` : ''}`)
            .then((data) => setLoaded({ key, data: data.items, error: '' }))
            .catch((err) =>
                setLoaded({
                    key,
                    data: [],
                    error:
                        err instanceof ApiError ? err.message : '商品情報の読み込みに失敗しました',
                }),
            )
    }, [category, key])

    return {
        products: current?.data ?? loaded?.data ?? [],
        loading,
        error: current?.error ?? '',
    }
}

export function useProduct(productId?: string) {
    const key = productId ?? ''
    const [loaded, setLoaded] = useState<Loaded<Product | null> | null>(null)
    const current = loaded?.key === key ? loaded : null
    const loading = Boolean(key) && current === null

    useEffect(() => {
        if (!productId) return

        apiFetch<Product>(`/products/${encodeURIComponent(productId)}`)
            .then((product) => setLoaded({ key, data: product, error: '' }))
            .catch((err) =>
                setLoaded({
                    key,
                    data: null,
                    error:
                        err instanceof ApiError ? err.message : '商品情報の読み込みに失敗しました',
                }),
            )
    }, [key, productId])

    return {
        product: key ? (current?.data ?? loaded?.data ?? null) : null,
        loading,
        error: key ? (current?.error ?? '') : '商品が指定されていません',
    }
}
