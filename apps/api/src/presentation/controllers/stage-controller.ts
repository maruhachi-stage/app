import type { StageQueryService } from '#application/services/stage-query-service.js'
import { AppError } from '#lib/errors.js'
import { imageUrl } from '#lib/format.js'
import type {
  StageIdParams,
  StageListQuery,
  StageSchedulesQuery,
} from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'
import { successResponse } from '#presentation/response.js'

export class StageController {
  constructor(private readonly stageQueryService: StageQueryService) {}

  list = async (c: RouteContext<{ query: StageListQuery }>) => {
    const requestId = c.get('requestId')
    const { date, status, type } = c.req.valid('query')

    const stages = await this.stageQueryService.list({ date, status, type })
    const items = await Promise.all(
      stages.map(async (stage) => ({
        id: stage.id,
        type: stage.type,
        title: stage.title,
        description: stage.description,
        durationMin: stage.durationMin,
        thumbnailUrl: imageUrl(stage.thumbnailUrl),
        status: stage.status,
        playwright: stage.playwright,
        director: stage.director,
        schedules: date
          ? (await this.stageQueryService.getSchedules(stage.id, date)).map(toScheduleResponse)
          : [],
      })),
    )
    return c.json(successResponse({ items }, requestId))
  }

  get = async (c: RouteContext<{ param: StageIdParams }>) => {
    const requestId = c.get('requestId')
    const stage = await this.stageQueryService.getById(c.req.valid('param').stageId)
    if (!stage) throw new AppError('NOT_FOUND', 'Stage not found')
    return c.json(successResponse(toStageResponse(stage), requestId))
  }

  getSchedules = async (c: RouteContext<{ param: StageIdParams; query: StageSchedulesQuery }>) => {
    const requestId = c.get('requestId')
    const { stageId } = c.req.valid('param')
    const result = await this.stageQueryService.getWithSchedules(stageId, c.req.valid('query').date)
    if (!result) throw new AppError('NOT_FOUND', 'Stage not found')
    return c.json(
      successResponse(
        {
          stage: toStageResponse(result.stage),
          schedules: result.schedules.map(toScheduleResponse),
        },
        requestId,
      ),
    )
  }
}

function toStageResponse(stage: Awaited<ReturnType<StageQueryService['getById']>> & {}) {
  if (!stage) throw new Error('Stage is required')
  return {
    id: stage.id,
    type: stage.type,
    title: stage.title,
    description: stage.description,
    durationMin: stage.durationMin,
    thumbnailUrl: imageUrl(stage.thumbnailUrl),
    status: stage.status,
    playwright: stage.playwright,
    director: stage.director,
  }
}

function toScheduleResponse(
  schedule: Awaited<ReturnType<StageQueryService['getSchedules']>>[number],
) {
  return {
    scheduleId: schedule.scheduleId,
    screenName: schedule.screenName,
    startsAt: schedule.startsAt,
    endsAt: schedule.endsAt,
    remainingSeats: schedule.remainingSeats,
    totalSeats: schedule.totalSeats,
  }
}
