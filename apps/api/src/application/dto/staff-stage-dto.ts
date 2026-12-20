import { z } from 'zod'

const jstDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const staffStageSchema = z.object({
  id: z.number().int(),
  type: z.enum(['movie', 'stage', 'event']),
  title: z.string(),
  description: z.string(),
  durationMin: z.number().int(),
  thumbnailUrl: z.string().nullable(),
  status: z.enum(['now_showing', 'coming_soon', 'ended']),
  playwright: z.string().nullable(),
  director: z.string().nullable(),
  /** 公開期間（最初と最後の上映日、日本時間）。上映が無ければ null */
  startDate: jstDate.nullable(),
  endDate: jstDate.nullable(),
})

export const staffStageListSchema = z.object({
  items: z.array(staffStageSchema),
})

export const staffStageScheduleSchema = z.object({
  scheduleId: z.number().int(),
  screenName: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  totalSeats: z.number().int(),
  remainingSeats: z.number().int(),
})

export const staffStageDetailSchema = z.object({
  stage: staffStageSchema,
  /** 登録されている公開状態。`stage.status` が「終了」でも編集の初期値に使える */
  registeredStatus: z.enum(['now_showing', 'coming_soon']),
  /** これからの上映（開始日時の早い順） */
  upcomingSchedules: z.array(staffStageScheduleSchema),
})

/** 新規作品登録用の入力チェック */
export const createStaffStageRequestSchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(['movie', 'stage', 'event']),
  status: z.enum(['now_showing', 'coming_soon']),
  durationMin: z.number().int().min(1),
  description: z.string().default(''),
})

/** 新規作品登録用の型 */
export type CreateStaffStageRequestDTO =
  z.infer<typeof createStaffStageRequestSchema>

export const staffStageUpdateRequestSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000),
  durationMin: z.number().int().min(1).max(600),
  status: z.enum(['now_showing', 'coming_soon']),
  playwright: z.string().trim().max(100).nullable(),
  director: z.string().trim().max(100).nullable(),
})

export const staffStageUpdateResponseSchema = z.object({ updated: z.literal(true) })

export type StaffStageUpdateRequestDTO = z.infer<typeof staffStageUpdateRequestSchema>
export type StaffStageDTO = z.infer<typeof staffStageSchema>
export type StaffStageListResponseDTO = z.infer<typeof staffStageListSchema>
export type StaffStageScheduleDTO = z.infer<typeof staffStageScheduleSchema>
export type StaffStageDetailResponseDTO = z.infer<typeof staffStageDetailSchema>
