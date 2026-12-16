/** 作品（映画・演劇・イベント）をスタッフが管理するときの見え方。 */

export type StaffStageType = 'movie' | 'stage' | 'event'

/** 登録された状態に、上映が終わった「終了」を加えたもの。 */
export type StaffStageStatus = 'now_showing' | 'coming_soon' | 'ended'

export type StaffStage = {
  id: number
  type: StaffStageType
  title: string
  description: string
  durationMin: number
  thumbnailFilename: string | null
  status: 'now_showing' | 'coming_soon'
  playwright: string | null
  director: string | null
  /** スタッフが付けたタグ（付けた順） */
  tags: string[]
  /** 最初の上映の開始日時（上映が1件も無ければ null） */
  firstStartsAt: Date | null
  /** 最後の上映の終了日時（上映が1件も無ければ null） */
  lastEndsAt: Date | null
}

/** スタッフが編集できる作品の項目。 */
export type StaffStageUpdate = Pick<
  StaffStage,
  'title' | 'description' | 'durationMin' | 'status' | 'playwright' | 'director' | 'tags'
>

/** 作品のポスターとして参照している画像。 */
export type StaffStagePoster = {
  imageId: number
  /** R2 のオブジェクトキー */
  storageKey: string
}

export type StaffStageSchedule = {
  scheduleId: number
  screenName: string
  startsAt: Date
  endsAt: Date
  totalSeats: number
  remainingSeats: number
}

/**
 * 最後の上映が終わっていれば「終了」。上映が無い作品は登録された状態のまま扱う。
 * DB には終了の状態を持たないため、公開期間から判定する。
 */
export function resolveStaffStageStatus(
  stage: Pick<StaffStage, 'status' | 'lastEndsAt'>,
  now: Date,
): StaffStageStatus {
  if (stage.lastEndsAt && stage.lastEndsAt.getTime() <= now.getTime()) return 'ended'
  return stage.status
}
