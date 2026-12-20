import type { Context } from 'hono'
import type {
  CreateStaffStageRequestDTO,
  StaffStageUpdateRequestDTO,
} from '#application/dto/staff-stage-dto.js'
import type { StaffStageService } from '#application/services/staff-stage-service.js'
import type { StageIdParams } from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import { successResponse } from '#presentation/response.js'
import type { AppEnv } from '#types.js'

export class StaffStageController {
  constructor(private readonly staffStageService: StaffStageService) {}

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

  create = async (c: RouteContext<{ json: CreateStaffStageRequestDTO }>) => {
    const result = await this.staffStageService.create(c.req.valid('json'))
    return c.json(
      successResponse(result, c.get('requestId')),
      201,
    )
  }

  update = async (c: RouteContext<{ param: StageIdParams; json: StaffStageUpdateRequestDTO }>) => {
    await this.staffStageService.update(c.req.valid('param').stageId, c.req.valid('json'))
    return c.json(successResponse({ updated: true }, c.get('requestId')), 200)
  }
}
