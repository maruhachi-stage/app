import { z } from 'zod'
import type { ProductCategory } from '#domain/entities/product.js'

export type PosProductDTO = {
  id: number
  slug: string
  name: string
  category: ProductCategory
  price: number
  imageUrl?: string
  stockQuantity: number | null
  isActive: boolean
}
export type PosProductListResponseDTO = { items: PosProductDTO[] }
export type PosSaleDTO = {
  id: number
  saleCode: string
  totalAmount: number
  paymentMethod: string
  createdAt: Date | string
}
export type PosSaleListResponseDTO = { items: PosSaleDTO[] }
export const posSaleRequestSchema = z.object({
  paymentMethod: z.enum(['cash', 'card', 'qr']),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1)
    .max(50),
})
export type CreatePosSaleRequestDTO = z.infer<typeof posSaleRequestSchema>
export type CreatePosSaleResponseDTO = { saleCode: string; totalAmount: number }
