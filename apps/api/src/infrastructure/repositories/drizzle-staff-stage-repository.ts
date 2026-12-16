import { and, asc, desc, eq, gte, sql } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import type { BatchItem } from 'drizzle-orm/batch'
import {
  images,
  parties,
  performances,
  screens,
  stageCredits,
  stageTags,
  stages,
} from '#infrastructure/database/schema.js'
import type {
  StaffStage,
  StaffStagePoster,
  StaffStageSchedule,
  StaffStageUpdate,
} from '#domain/entities/staff-stage.js'
import type { StaffStageRepository } from '#domain/interfaces/repositories/staff-stage-repository.js'
import { remainingSeats, screenTotalSeats } from './remaining-seats.js'
import { apiStageType, stageCreditName, stagePoster } from './stage-columns.js'

type StaffStageRow = Omit<StaffStage, 'firstStartsAt' | 'lastEndsAt' | 'tags'> & {
  firstStartsAt: number | null
  lastEndsAt: number | null
}

const toDate = (value: number | null) => (value === null ? null : new Date(Number(value)))

const toStaffStage = (row: StaffStageRow, tags: Map<number, string[]>): StaffStage => ({
  ...row,
  tags: tags.get(row.id) ?? [],
  firstStartsAt: toDate(row.firstStartsAt),
  lastEndsAt: toDate(row.lastEndsAt),
})

export class DrizzleStaffStageRepository implements StaffStageRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<StaffStage[]> {
    const rows = await this.selectStages().orderBy(desc(stages.createdAt), desc(stages.id))
    const tags = await this.findTags()
    return rows.map((row) => toStaffStage(row, tags))
  }

  async findById(stageId: number): Promise<StaffStage | null> {
    const [row] = await this.selectStages().where(eq(stages.id, stageId))
    return row ? toStaffStage(row, await this.findTags(stageId)) : null
  }

  /** 作品ごとのタグを付けた順に。作品を指定しなければすべて。 */
  private async findTags(stageId?: number): Promise<Map<number, string[]>> {
    const rows = await this.db
      .select({ stageId: stageTags.stageId, name: stageTags.name })
      .from(stageTags)
      .where(stageId === undefined ? undefined : eq(stageTags.stageId, stageId))
      .orderBy(asc(stageTags.stageId), asc(stageTags.displayOrder))
    const tags = new Map<number, string[]>()
    for (const row of rows) tags.set(row.stageId, [...(tags.get(row.stageId) ?? []), row.name])
    return tags
  }

  async update(stageId: number, input: StaffStageUpdate): Promise<boolean> {
    const { playwright, director, tags, ...columns } = input
    const rows = await this.db
      .update(stages)
      .set(columns)
      .where(eq(stages.id, stageId))
      .returning({ id: stages.id })
    if (rows.length === 0) return false

    // 監督・脚本は関係者として持つ。D1 に対話型 transaction がないため、
    // 先に関係者を用意してから、役割ごとの付け替えを1つの batch で行う。
    const credits = [
      { role: 'director' as const, name: director },
      { role: 'playwright' as const, name: playwright },
    ]
    const statements: BatchItem<'sqlite'>[] = []
    for (const { role, name } of credits) {
      statements.push(
        this.db
          .delete(stageCredits)
          .where(and(eq(stageCredits.stageId, stageId), eq(stageCredits.role, role))),
      )
      if (name) {
        const partyId = await this.findOrCreatePerson(name)
        statements.push(this.db.insert(stageCredits).values({ stageId, partyId, role }))
      }
    }
    // タグは付け直す。並びは入力の順
    statements.push(this.db.delete(stageTags).where(eq(stageTags.stageId, stageId)))
    if (tags.length > 0) {
      statements.push(
        this.db
          .insert(stageTags)
          .values(tags.map((name, displayOrder) => ({ stageId, name, displayOrder }))),
      )
    }
    await this.db.batch(statements as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]])
    return true
  }

  /** 同じ名前の人がいればその人を、いなければ新しく登録した人を返す。 */
  private async findOrCreatePerson(name: string): Promise<number> {
    const existing = await this.db
      .select({ id: parties.id })
      .from(parties)
      .where(and(eq(parties.kind, 'person'), eq(parties.name, name)))
      .orderBy(asc(parties.id))
      .limit(1)
      .get()
    if (existing) return existing.id
    const created = await this.db
      .insert(parties)
      .values({ kind: 'person', name })
      .returning({ id: parties.id })
      .get()
    if (!created) throw new Error('Failed to create party')
    return created.id
  }

  async findPoster(stageId: number): Promise<StaffStagePoster | null> {
    const row = await this.db
      .select({ imageId: images.id, storageKey: images.storageKey })
      .from(stages)
      .innerJoin(images, eq(images.id, stages.posterImageId))
      .where(eq(stages.id, stageId))
      .get()
    return row ?? null
  }

  async setPoster(stageId: number, storageKey: string): Promise<void> {
    // 画像の登録と付け替えを1つの batch にし、どちらかだけが残らないようにする
    await this.db.batch([
      this.db.insert(images).values({ kind: 'dynamic', storageKey }),
      this.db
        .update(stages)
        .set({
          posterImageId: sql`(SELECT id FROM images WHERE storage_key = ${storageKey})`,
        })
        .where(eq(stages.id, stageId)),
    ])
  }

  async clearPoster(stageId: number): Promise<void> {
    await this.db.update(stages).set({ posterImageId: null }).where(eq(stages.id, stageId))
  }

  async deleteImage(imageId: number): Promise<void> {
    await this.db.delete(images).where(eq(images.id, imageId))
  }

  async findUpcomingSchedules(
    stageId: number,
    from: Date,
    limit: number,
  ): Promise<StaffStageSchedule[]> {
    const rows = await this.db
      .select({
        scheduleId: performances.id,
        screenName: screens.name,
        startsAt: performances.startsAt,
        endsAt: performances.endsAt,
        totalSeats: screenTotalSeats,
        remainingSeats: remainingSeats(new Date()),
      })
      .from(performances)
      .innerJoin(screens, eq(screens.id, performances.screenId))
      .where(and(eq(performances.stageId, stageId), gte(performances.startsAt, from)))
      .orderBy(asc(performances.startsAt))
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
        id: stages.id,
        type: apiStageType,
        title: stages.title,
        description: stages.description,
        durationMin: stages.durationMin,
        thumbnailFilename: stagePoster,
        status: stages.status,
        playwright: stageCreditName('playwright'),
        director: stageCreditName('director'),
        firstStartsAt: sql<number | null>`MIN(${performances.startsAt})`,
        lastEndsAt: sql<number | null>`MAX(${performances.endsAt})`,
      })
      .from(stages)
      .leftJoin(performances, eq(performances.stageId, stages.id))
      .groupBy(stages.id)
      .$dynamic()
  }
}
