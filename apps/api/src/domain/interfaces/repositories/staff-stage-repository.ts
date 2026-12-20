import type {
  StaffStage,
  StaffStageSchedule,
  StaffStageUpdate,
} from '#domain/entities/staff-stage.js'

export type CreateStageInput = {
  title: string
  type: 'movie' | 'stage' | 'event'
  status: 'now_showing' | 'coming_soon'
  durationMin: number
  description: string
}

export interface StaffStageRepository {
  /** 映画・演劇・イベントをすべて返す（公開状態や上映の有無で絞り込まない）。 */
  findAll(): Promise<StaffStage[]>
  findById(stageId: number): Promise<StaffStage | null>
  /** 新しい作品を登録する。 */
  create(input: CreateStageInput): Promise<number>
  /** 作品を更新する。対象が無ければ `false`。 */
  update(stageId: number, input: StaffStageUpdate): Promise<boolean>
  /** `from` 以降に始まる上映を開始日時の早い順に、最大 `limit` 件返す。非公開の上映も含む。 */
  findUpcomingSchedules(stageId: number, from: Date, limit: number): Promise<StaffStageSchedule[]>
}
