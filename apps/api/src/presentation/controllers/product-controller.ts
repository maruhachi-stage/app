import { AppError } from '#domain/errors/appError.js'
import type { ProductService } from '#application/services/product-service.js'
import type { ProductIdParams, ProductListQuery } from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import { successResponse } from '#presentation/response.js'

export class ProductController {
  constructor(private readonly productService: ProductService) {}
  listProducts = async (context: RouteContext<{ query: ProductListQuery }>) => {
    const { category } = context.req.valid('query')
    return context.json(
      successResponse(
        await this.productService.listProducts({ category }),
        context.get('requestId'),
      ),
    )
  }
  getProduct = async (context: RouteContext<{ param: ProductIdParams }>) => {
    const product = await this.productService.getProduct(context.req.valid('param').productId)
    if (!product) throw new AppError('NOT_FOUND', 'Product not found')
    return context.json(successResponse(product, context.get('requestId')))
  }
}
