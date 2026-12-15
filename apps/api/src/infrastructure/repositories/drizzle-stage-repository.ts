import { and, asc, desc, eq, gte, lt, ne, sql } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { performances, screens, stages } from '#infrastructure/database/schema.js'
import type { Stage } from '#domain/entities/stage.js'
import type { StageSchedule } from '#domain/entities/stage-schedule.js'
import type {
  FindStagesCriteria,
  StageRepository,
} from '#domain/interfaces/repositories/stage-repository.js'
import { jstDateUtcRange } from '#lib/jst-date-range.js'
import { remainingSeats, screenTotalSeats } from './remaining-seats.js'
import { apiStageType, stageCreditName, stagePoster, toStageKind } from './stage-columns.js'

const toStage = (row: {
  id: number
  type: 'stage' | 'event'
  title: string
  description: string
  durationMin: number
  thumbnailUrl: string | null
  status: 'now_showing' | 'coming_soon'
  playwright: string | null
  director: string | null
}): Stage => row

export class DrizzleStageRepository implements StageRepository {
  constructor(private readonly db: Database) {}

  async findById(stageId: number): Promise<Stage | null> {
    const [row] = await this.db
      .select({
        id: stages.id,
        type: apiStageType,
        title: stages.title,
        description: stages.description,
        durationMin: stages.durationMin,
        thumbnailUrl: stagePoster,
        status: stages.status,
        playwright: stageCreditName('playwright'),
        director: stageCreditName('director'),
      })
      .from(stages)
      .where(and(eq(stages.id, stageId), ne(stages.kind, 'movie')))
    return row ? toStage(row as Stage) : null
  }

  async findSchedulesByStageId(stageId: number, date?: string): Promise<StageSchedule[]> {
    const conditions = [eq(performances.stageId, stageId), eq(performances.isPublic, true)]
    if (date) {
      const { start, end } = jstDateUtcRange(date)
      conditions.push(gte(performances.startsAt, start), lt(performances.startsAt, end))
    }
    const rows = await this.db
      .select({
        scheduleId: performances.id,
        screenName: screens.name,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        remainingSeats: remainingSeats(new Date()),
        totalSeats: screenTotalSeats,
      })
      .from(performances)
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .where(and(...conditions))
      .orderBy(asc(performances.startsAt))
    return rows.map((row) => ({
      ...row,
      remainingSeats: Number(row.remainingSeats),
      totalSeats: Number(row.totalSeats),
    }))
  }

  async findAll(criteria: FindStagesCriteria): Promise<Stage[]> {
    const conditions = [
      criteria.type ? eq(stages.kind, toStageKind(criteria.type)) : ne(stages.kind, 'movie'),
    ]
    if (criteria.status) conditions.push(eq(stages.status, criteria.status))
    if (criteria.date) {
      const { start, end } = jstDateUtcRange(criteria.date)
      conditions.push(sql`${stages.id} IN (
        SELECT DISTINCT ${performances.stageId} FROM ${performances}
        WHERE ${performances.isPublic} = true AND ${performances.startsAt} >= ${start.getTime()} AND ${performances.startsAt} < ${end.getTime()}
      )`)
    }
    const rows = await this.db
      .select({
        id: stages.id,
        type: apiStageType,
        title: stages.title,
        description: stages.description,
        durationMin: stages.durationMin,
        thumbnailUrl: stagePoster,
        status: stages.status,
        playwright: stageCreditName('playwright'),
        director: stageCreditName('director'),
      })
      .from(stages)
      .where(and(...conditions))
      .orderBy(desc(stages.createdAt))
    return rows.map((row) => toStage(row as Stage))
  }
}
