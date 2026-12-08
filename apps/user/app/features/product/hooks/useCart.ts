// Application: カートのContextと参照hook
import { createContext, useContext } from 'react'
import type {
    Product,
    ProductCategory,
    SelectedProductOption,
} from '~/features/product/domain/product'

export type CartItem = {
    id: string
    productId: string
    name: string
    category: ProductCategory
    price: number
    quantity: number
    imageUrl?: string
    movieTitle?: string
    options?: SelectedProductOption[]
}

export type CartContextValue = {
    items: CartItem[]
    addItem: (product: Product, options?: SelectedProductOption[], quantity?: number) => void
    removeItem: (id: string) => void
    updateQuantity: (id: string, delta: number) => void
    clearCart: () => void
    quantityFor: (id: string) => number
    totalPrice: number
    totalCount: number
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart() {
    const context = useContext(CartContext)
    if (!context) throw new Error('useCart must be used within CartProvider')
    return context
}
