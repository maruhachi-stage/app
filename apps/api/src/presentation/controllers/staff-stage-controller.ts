import type { Context } from 'hono'
import type { StaffStageUpdateRequestDTO } from '#application/dto/staff-stage-dto.js'
import type { StaffStagePosterService } from '#application/services/staff-stage-poster-service.js'
import type { StaffStageService } from '#application/services/staff-stage-service.js'
import type { StageIdParams } from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import { successResponse } from '#presentation/response.js'
import type { AppEnv } from '#types.js'

export class StaffStageController {
  constructor(
    private readonly staffStageService: StaffStageService,
    private readonly posterService: StaffStagePosterService,
  ) {}

  list = async (c: Context<AppEnv>) =>
    c.json(successResponse(await this.staffStageService.list(), c.get('requestId')), 200)

  get = async (c: RouteContext<{ param: StageIdParams }>) =>
    c.json(
      successResponse(
        await this.staffStageService.get(c.req.valid('param').stageId),
        c.get('requestId'),
      ),
      200,
    )

  update = async (c: RouteContext<{ param: StageIdParams; json: StaffStageUpdateRequestDTO }>) => {
    await this.staffStageService.update(c.req.valid('param').stageId, c.req.valid('json'))
    return c.json(successResponse({ updated: true }, c.get('requestId')), 200)
  }

  /** 本文は画像そのもの。形式は Content-Type で受け取る。 */
  replacePoster = async (c: RouteContext<{ param: StageIdParams }>) => {
    const result = await this.posterService.replace(
      c.req.valid('param').stageId,
      await c.req.arrayBuffer(),
      c.req.header('content-type') ?? null,
    )
    return c.json(successResponse(result, c.get('requestId')), 200)
  }

  deletePoster = async (c: RouteContext<{ param: StageIdParams }>) => {
    await this.posterService.remove(c.req.valid('param').stageId)
    return c.json(successResponse({ thumbnailUrl: null }, c.get('requestId')), 200)
  }
}
