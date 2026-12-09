import { useEffect, useState } from 'react'
import { apiFetch, ApiError } from '~/lib/api-client'
import type { Product, ProductCategory } from '~/features/product/model/product'
import type { Loaded } from '~/features/product/model/loaded'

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
