// Presentation: カートのContext Provider
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
    buildConfiguredProductId,
    getConfiguredPrice,
    type Product,
    type SelectedProductOption,
} from '~/features/product/domain/product'
import { CartContext, type CartItem } from '~/features/product/hooks/useCart'

const STORAGE_KEY = 'hal_cinema_product_cart'

function readStoredItems(): CartItem[] {
    if (typeof window === 'undefined') return []
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? (JSON.parse(raw) as CartItem[]) : []
    } catch {
        localStorage.removeItem(STORAGE_KEY)
        return []
    }
}

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>(readStoredItems)

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    }, [items])

    function addItem(product: Product, options: SelectedProductOption[] = [], quantity = 1) {
        if (product.isSoldOut) return
        setItems((current) => {
            const configuredId = buildConfiguredProductId(product.id, options)
            const existing = current.find((item) => item.id === configuredId)
            if (existing) {
                return current.map((item) =>
                    item.id === configuredId
                        ? { ...item, quantity: item.quantity + quantity }
                        : item,
                )
            }
            return [
                ...current,
                {
                    id: configuredId,
                    productId: product.id,
                    name: product.name,
                    category: product.category,
                    price: getConfiguredPrice(product, options),
                    quantity,
                    imageUrl: product.imageUrl,
                    movieTitle: product.movieTitle,
                    options,
                },
            ]
        })
    }

    function removeItem(id: string) {
        setItems((current) => current.filter((item) => item.id !== id))
    }

    function updateQuantity(id: string, delta: number) {
        setItems((current) =>
            current
                .map((item) => {
                    if (item.id !== id) return item
                    const quantity = item.quantity + delta
                    return quantity > 0 ? { ...item, quantity } : null
                })
                .filter((item): item is CartItem => item !== null),
        )
    }

    function clearCart() {
        setItems([])
    }

    function quantityFor(id: string) {
        return items
            .filter((item) => item.productId === id || item.id === id)
            .reduce((sum, item) => sum + item.quantity, 0)
    }

    const totalPrice = useMemo(
        () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        [items],
    )
    const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                quantityFor,
                totalPrice,
                totalCount,
            }}
        >
            {children}
        </CartContext.Provider>
    )
}
