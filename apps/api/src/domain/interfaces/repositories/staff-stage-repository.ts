import type {
  StaffStage,
  StaffStagePoster,
  StaffStageSchedule,
  StaffStageUpdate,
} from '#domain/entities/staff-stage.js'

export interface StaffStageRepository {
  /** 映画・演劇・イベントをすべて返す（公開状態や上映の有無で絞り込まない）。 */
  findAll(): Promise<StaffStage[]>
  findById(stageId: number): Promise<StaffStage | null>
  /** 作品を更新する。対象が無ければ `false`。 */
  update(stageId: number, input: StaffStageUpdate): Promise<boolean>
  /** 作品が参照しているポスター画像。無ければ `null`。 */
  findPoster(stageId: number): Promise<StaffStagePoster | null>
  /** 新しい画像を登録し、作品のポスターをその画像に付け替える。 */
  setPoster(stageId: number, storageKey: string): Promise<void>
  /** 作品からポスターの参照を外す（画像そのものは残す）。 */
  clearPoster(stageId: number): Promise<void>
  /** 画像を削除する。参照している作品のポスターは外れる。 */
  deleteImage(imageId: number): Promise<void>
  /** `from` 以降に始まる上映を開始日時の早い順に、最大 `limit` 件返す。非公開の上映も含む。 */
  findUpcomingSchedules(stageId: number, from: Date, limit: number): Promise<StaffStageSchedule[]>
}
