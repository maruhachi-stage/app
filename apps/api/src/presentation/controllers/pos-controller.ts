import type { Context } from 'hono'
import type { CreatePosSaleRequestDTO } from '#application/dto/pos-dto.js'
import type { PosService } from '#application/services/pos-service.js'
import type { PosSaleListQuery } from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import type { AppEnv } from '#types.js'
import { successResponse } from '#presentation/response.js'

export class PosController {
  constructor(private readonly posService: PosService) {}
  listProducts = async (context: Context<AppEnv>) =>
    context.json(successResponse(await this.posService.listProducts(), context.get('requestId')))
  listSales = async (context: RouteContext<{ query: PosSaleListQuery }>) => {
    const limit = context.req.valid('query').limit
    return context.json(
      successResponse(await this.posService.listSales(limit), context.get('requestId')),
    )
  }
  createSale = async (context: RouteContext<{ json: CreatePosSaleRequestDTO }>) => {
    const data = context.req.valid('json')
    const items = Array.from(
      data.items.reduce((map, item) => {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity)
        return map
      }, new Map<number, number>()),
    ).map(([productId, quantity]) => ({ productId, quantity }))
    return context.json(
      successResponse(
        await this.posService.createSale({ paymentMethod: data.paymentMethod, items }),
        context.get('requestId'),
      ),
      201,
    )
  }
}
