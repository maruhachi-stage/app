import { and, asc, desc, eq, gte, sql } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { schedules, screens, screenings } from '#infrastructure/database/schema.js'
import type { StaffStage, StaffStageSchedule } from '#domain/entities/staff-stage.js'
import type {
  StaffStageRepository,
  CreateStageInput,
} from '#domain/interfaces/repositories/staff-stage-repository.js'
import { remainingSeats } from './remaining-seats.js'
import { screeningThumbnail } from './screening-thumbnail.js'

type StaffStageRow = Omit<StaffStage, 'firstStartsAt' | 'lastEndsAt'> & {
  firstStartsAt: number | null
  lastEndsAt: number | null
}

const toDate = (value: number | null) => (value === null ? null : new Date(Number(value)))

const toStaffStage = (row: StaffStageRow): StaffStage => ({
  ...row,
  firstStartsAt: toDate(row.firstStartsAt),
  lastEndsAt: toDate(row.lastEndsAt),
})

export class DrizzleStaffStageRepository implements StaffStageRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<StaffStage[]> {
    const rows = await this.selectStages().orderBy(desc(screenings.createdAt), desc(screenings.id))
    return rows.map(toStaffStage)
  }

  async findById(stageId: number): Promise<StaffStage | null> {
    const [row] = await this.selectStages().where(eq(screenings.id, stageId))
    return row ? toStaffStage(row) : null
  }

  async findUpcomingSchedules(
    stageId: number,
    from: Date,
    limit: number,
  ): Promise<StaffStageSchedule[]> {
    const rows = await this.db
      .select({
        scheduleId: schedules.id,
        screenName: screens.name,
        startsAt: schedules.startsAt,
        endsAt: schedules.endsAt,
        totalSeats: screens.totalSeats,
        remainingSeats: remainingSeats(new Date()),
      })
      .from(schedules)
      .innerJoin(screens, eq(screens.id, schedules.screenId))
      .where(and(eq(schedules.screeningId, stageId), gte(schedules.startsAt, from)))
      .orderBy(asc(schedules.startsAt))
      .limit(limit)
    return rows.map((row) => ({
      ...row,
      totalSeats: Number(row.totalSeats),
      remainingSeats: Number(row.remainingSeats),
    }))
  }

  /** 作品と、その上映の最初の開始・最後の終了。上映の無い作品も残すため外部結合する。 */
  private selectStages() {
    return this.db
      .select({
        id: screenings.id,
        type: screenings.type,
        title: screenings.title,
        description: screenings.description,
        durationMin: screenings.durationMin,
        thumbnailFilename: screeningThumbnail,
        status: screenings.status,
        playwright: screenings.playwright,
        director: screenings.director,
        firstStartsAt: sql<number | null>`MIN(${schedules.startsAt})`,
        lastEndsAt: sql<number | null>`MAX(${schedules.endsAt})`,
      })
      .from(screenings)
      .leftJoin(schedules, eq(schedules.screeningId, screenings.id))
      .groupBy(screenings.id)
      .$dynamic()
  }



  async create(input: CreateStageInput): Promise<number> {
    const [created] = await this.db
      .insert(screenings)
      .values({
        title: input.title,
        type: input.type,
        status: input.status,
        durationMin: input.durationMin,
        description: input.description,
      })
      .returning({ id: screenings.id })

    return created.id
  }
}
