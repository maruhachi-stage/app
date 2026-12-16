import type { StaffStage, StaffStageSchedule } from '#domain/entities/staff-stage.js'

export type CreateStageInput = {
  title: string
  type: 'movie' | 'stage' | 'event'
  status: 'now_showing' | 'coming_soon'
  durationMin: number
  description: string
}

export interface StaffStageRepository {
  /** 映画・演劇・イベントをすべて返す。 */
  findAll(): Promise<StaffStage[]>

  findById(stageId: number): Promise<StaffStage | null>

  /** 今後の上映スケジュールを取得する。 */
  findUpcomingSchedules(
    stageId: number,
    from: Date,
    limit: number,
  ): Promise<StaffStageSchedule[]>

  /** 新しい作品を登録する。 */
  create(input: CreateStageInput): Promise<number>
}
