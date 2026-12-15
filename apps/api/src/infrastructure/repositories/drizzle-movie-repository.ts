import { and, asc, desc, eq, gte, lt, sql } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { performances, screens, stages } from '#infrastructure/database/schema.js'
import type { Movie } from '#domain/entities/movie.js'
import type { MovieSchedule } from '#domain/entities/movie-schedule.js'
import type { PublicSchedule } from '#domain/entities/public-schedule.js'
import type { MovieRepository } from '#domain/interfaces/repositories/movie-repository.js'
import { jstDateUtcRange } from '#lib/jst-date-range.js'
import { remainingSeats, screenTotalSeats } from './remaining-seats.js'
import { apiStageType, stagePoster } from './stage-columns.js'

const hasPublicScheduleOn = (date: string) => {
  const { start, end } = jstDateUtcRange(date)
  return sql`${stages.id} IN (
    SELECT DISTINCT stage_id FROM performances
    WHERE is_public = 1 AND starts_at >= ${start.getTime()} AND starts_at < ${end.getTime()}
  )`
}

export class DrizzleMovieRepository implements MovieRepository {
  constructor(private readonly db: Database) {}

  async findMovies({
    status,
    date,
  }: {
    status?: Movie['status']
    date?: string
  }): Promise<Movie[]> {
    const conditions = [eq(stages.kind, 'movie')]
    if (status) conditions.push(eq(stages.status, status))
    if (date) conditions.push(hasPublicScheduleOn(date))

    const rows = await this.db
      .select({
        id: stages.id,
        title: stages.title,
        description: stages.description,
        durationMin: stages.durationMin,
        status: stages.status,
        thumbnailFilename: stagePoster,
      })
      .from(stages)
      .where(and(...conditions))
      .orderBy(desc(stages.createdAt))

    return rows.map((row) => ({ ...row, status: row.status as Movie['status'] }))
  }

  async findMovieById(movieId: number): Promise<Movie | null> {
    const [row] = await this.db
      .select({
        id: stages.id,
        title: stages.title,
        description: stages.description,
        durationMin: stages.durationMin,
        status: stages.status,
        thumbnailFilename: stagePoster,
      })
      .from(stages)
      .where(and(eq(stages.id, movieId), eq(stages.kind, 'movie')))

    return row ? { ...row, status: row.status as Movie['status'] } : null
  }

  async findSchedulesByMovieId(movieId: number, date?: string): Promise<MovieSchedule[]> {
    const conditions = [eq(performances.stageId, movieId), eq(performances.isPublic, true)]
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

  async findPublicScheduleById(scheduleId: number): Promise<PublicSchedule | null> {
    const [row] = await this.db
      .select({
        scheduleId: performances.id,
        type: apiStageType,
        screeningId: performances.stageId,
        title: stages.title,
        thumbnailFilename: stagePoster,
        durationMin: stages.durationMin,
        screenName: screens.name,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        remainingSeats: remainingSeats(new Date()),
        totalSeats: screenTotalSeats,
      })
      .from(performances)
      .innerJoin(stages, eq(stages.id, performances.stageId))
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .where(and(eq(performances.id, scheduleId), eq(performances.isPublic, true)))

    if (!row) return null
    const isMovie = row.type === 'movie'
    return {
      scheduleId: row.scheduleId,
      type: row.type,
      movieId: isMovie ? row.screeningId : null,
      movieTitle: isMovie ? row.title : null,
      stageId: isMovie ? null : row.screeningId,
      stageTitle: isMovie ? null : row.title,
      thumbnailFilename: row.thumbnailFilename,
      durationMin: row.durationMin,
      screenName: row.screenName,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      remainingSeats: Number(row.remainingSeats),
      totalSeats: Number(row.totalSeats),
    }
  }
}
