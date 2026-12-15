import { asc, eq } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { images, screens, seatLayouts } from '#infrastructure/database/schema.js'
import { screenTotalSeats } from './remaining-seats.js'
import type { Screen } from '#domain/entities/screen.js'
import type { ScreenRepository } from '#domain/interfaces/repositories/screen-repository.js'

type ScreenRow = {
  id: number
  name: string
  size: 'large' | 'medium' | 'small'
  totalSeats: number
  backgroundImageUrl: string | null
  aspectRatioWidth: number | null
  aspectRatioHeight: number | null
}

const toScreen = (row: ScreenRow): Screen => ({
  id: row.id,
  name: row.name,
  size: row.size,
  totalSeats: Number(row.totalSeats),
  backgroundImageUrl: row.backgroundImageUrl,
  aspectRatioWidth: row.aspectRatioWidth,
  aspectRatioHeight: row.aspectRatioHeight,
})

export class DrizzleScreenRepository implements ScreenRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<Screen[]> {
    const rows = await this.baseQuery().orderBy(asc(screens.id))
    return rows.map(toScreen)
  }

  async findById(screenId: number): Promise<Screen | null> {
    const [row] = await this.baseQuery().where(eq(screens.id, screenId))
    return row ? toScreen(row) : null
  }
  private baseQuery() {
    return this.db
      .select({
        id: screens.id,
        name: screens.name,
        size: screens.size,
        totalSeats: screenTotalSeats,
        backgroundImageUrl: images.storageKey,
        aspectRatioWidth: seatLayouts.aspectRatioWidth,
        aspectRatioHeight: seatLayouts.aspectRatioHeight,
      })
      .from(screens)
      .leftJoin(seatLayouts, eq(screens.id, seatLayouts.screenId))
      .leftJoin(images, eq(images.id, seatLayouts.backgroundImageId))
  }
}
