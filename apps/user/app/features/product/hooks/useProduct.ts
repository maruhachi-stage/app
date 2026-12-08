import { useEffect, useState } from 'react'
import { apiFetch, ApiError } from '~/lib/api-client'
import type { Product } from '~/features/product/model/product'
import type { Loaded } from '~/features/product/model/loaded'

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

    if (!key) {
        return { product: null, loading: false, error: '商品が指定されていません' }
    }

    return {
        product: current?.data ?? loaded?.data ?? null,
        loading,
        error: current?.error ?? '',
    }
}
