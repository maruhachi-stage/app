import type {
  StaffStageDTO,
  StaffStageDetailResponseDTO,
  StaffStageListResponseDTO,
  StaffStageUpdateRequestDTO,
} from '#application/dto/staff-stage-dto.js'
import { resolveStaffStageStatus, type StaffStage } from '#domain/entities/staff-stage.js'
import { AppError } from '#domain/errors/appError.js'
import type { StaffStageRepository } from '#domain/interfaces/repositories/staff-stage-repository.js'
import { imageUrl } from '#lib/format.js'

/** 詳細に並べる「これからの上映」の件数。 */
const UPCOMING_SCHEDULE_LIMIT = 10

/** スタッフ画面の作品（映画・演劇・イベント）の参照と更新。 */
export class StaffStageService {
  constructor(private readonly stages: StaffStageRepository) {}

  async list(now = new Date()): Promise<StaffStageListResponseDTO> {
    const stages = await this.stages.findAll()
    return { items: stages.map((stage) => toStaffStageDTO(stage, now)) }
  }

  async get(stageId: number, now = new Date()): Promise<StaffStageDetailResponseDTO> {
    const stage = await this.stages.findById(stageId)
    if (!stage) throw new AppError('NOT_FOUND', 'Stage not found')
    const schedules = await this.stages.findUpcomingSchedules(stageId, now, UPCOMING_SCHEDULE_LIMIT)
    return {
      stage: toStaffStageDTO(stage, now),
      registeredStatus: stage.status,
      upcomingSchedules: schedules.map((schedule) => ({
        ...schedule,
        startsAt: schedule.startsAt.toISOString(),
        endsAt: schedule.endsAt.toISOString(),
      })),
    }
  }

  /** 作品の基本情報を更新する。登録済みの上映の時刻は変えない。 */
  async update(stageId: number, input: StaffStageUpdateRequestDTO): Promise<void> {
    const updated = await this.stages.update(stageId, {
      ...input,
      playwright: input.playwright || null,
      director: input.director || null,
      tags: [...new Set(input.tags)],
    })
    if (!updated) throw new AppError('NOT_FOUND', 'Stage not found')
  }
}

export function toStaffStageDTO(stage: StaffStage, now: Date): StaffStageDTO {
  return {
    id: stage.id,
    type: stage.type,
    title: stage.title,
    description: stage.description,
    durationMin: stage.durationMin,
    thumbnailUrl: imageUrl(stage.thumbnailFilename),
    status: resolveStaffStageStatus(stage, now),
    playwright: stage.playwright,
    director: stage.director,
    tags: stage.tags,
    startDate: stage.firstStartsAt ? toJstDate(stage.firstStartsAt) : null,
    endDate: stage.lastEndsAt ? toJstDate(stage.lastEndsAt) : null,
  }
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000

/** 日本時間の日付（YYYY-MM-DD）。 */
function toJstDate(date: Date): string {
  return new Date(date.getTime() + JST_OFFSET_MS).toISOString().slice(0, 10)
}
