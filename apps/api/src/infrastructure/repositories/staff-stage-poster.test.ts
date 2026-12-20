import { env } from 'cloudflare:test'
import { eq } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import type { ImageStorage } from '#application/ports/image-storage.js'
import { AppError } from '#domain/errors/appError.js'
import { createDatabase } from '#infrastructure/database/database.js'
import { images } from '#infrastructure/database/schema.js'
import { DrizzleStaffStageRepository } from './drizzle-staff-stage-repository.js'
import {
  POSTER_MAX_BYTES,
  StaffStagePosterService,
} from '#application/services/staff-stage-poster-service.js'

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const png = (size = 16) => {
  const bytes = new Uint8Array(size)
  bytes.set(PNG)
  return bytes.buffer
}

/** 置いたキーと消したキーを記録するだけのストレージ。 */
function memoryStorage() {
  const objects = new Map<string, ArrayBuffer>()
  const deleted: string[] = []
  const storage: ImageStorage = {
    get: async () => null,
    put: async (key, body) => void objects.set(key, body),
    delete: async (key) => {
      deleted.push(key)
      objects.delete(key)
    },
  }
  return { storage, objects, deleted }
}

function setup() {
  const db = createDatabase(env as { DB: D1Database })
  const repository = new DrizzleStaffStageRepository(db)
  const memory = memoryStorage()
  let n = 0
  const service = new StaffStagePosterService(repository, memory.storage, () => `id${++n}`)
  const imageExists = async (storageKey: string) =>
    Boolean(await db.select().from(images).where(eq(images.storageKey, storageKey)).get())
  return { repository, service, imageExists, ...memory }
}

const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error: unknown) => (error instanceof AppError ? error.code : error),
  )

// 同じファイルのテストは DB を共有するので、テストごとに別の作品を使う
describe('StaffStagePosterService', () => {
  it('差し替えると新しい画像を参照し、初期データの画像は消さない', async () => {
    const { repository, service, objects, deleted, imageExists } = setup()
    expect((await repository.findPoster(1))?.storageKey).toBe('movie_1_01.jpg')

    const result = await service.replace(1, png(), 'image/png')

    expect(result.thumbnailUrl).toBe('/images/uploads/stages/1/id1.png')
    expect((await repository.findPoster(1))?.storageKey).toBe('uploads/stages/1/id1.png')
    expect((await repository.findById(1))?.thumbnailFilename).toBe('uploads/stages/1/id1.png')
    expect(objects.has('uploads/stages/1/id1.png')).toBe(true)
    expect(deleted).toEqual([])
    expect(await imageExists('movie_1_01.jpg')).toBe(true)
  })

  it('アップロードした画像を差し替えると、前の画像を行ごと消す', async () => {
    const { repository, service, objects, deleted, imageExists } = setup()
    await service.replace(3, png(), 'image/png')
    await service.replace(3, png(), 'image/png; charset=binary')

    expect(deleted).toEqual(['uploads/stages/3/id1.png'])
    expect([...objects.keys()]).toEqual(['uploads/stages/3/id2.png'])
    expect(await imageExists('uploads/stages/3/id1.png')).toBe(false)
    expect((await repository.findPoster(3))?.storageKey).toBe('uploads/stages/3/id2.png')
  })

  it('外すとポスターが無くなり、アップロードした画像は消す', async () => {
    const { repository, service, deleted, imageExists } = setup()
    await service.remove(2)
    expect(await repository.findPoster(2)).toBeNull()
    expect(await imageExists('movie_2_01.jpg')).toBe(true)
    expect(deleted).toEqual([])

    await service.replace(2, png(), 'image/png')
    await service.remove(2)
    expect(await repository.findPoster(2)).toBeNull()
    expect(deleted).toEqual(['uploads/stages/2/id1.png'])
    expect(await imageExists('uploads/stages/2/id1.png')).toBe(false)
  })

  it('形式・中身・大きさ・作品を確かめる', async () => {
    const { service, objects } = setup()
    expect(await codeOf(service.replace(1, png(), 'image/gif'))).toBe('UNSUPPORTED_MEDIA_TYPE')
    expect(await codeOf(service.replace(1, png(), null))).toBe('UNSUPPORTED_MEDIA_TYPE')
    expect(await codeOf(service.replace(1, new ArrayBuffer(16), 'image/png'))).toBe(
      'UNSUPPORTED_MEDIA_TYPE',
    )
    expect(await codeOf(service.replace(1, new ArrayBuffer(0), 'image/png'))).toBe(
      'VALIDATION_ERROR',
    )
    expect(await codeOf(service.replace(1, png(POSTER_MAX_BYTES + 1), 'image/png'))).toBe(
      'IMAGE_TOO_LARGE',
    )
    expect(await codeOf(service.replace(999_999, png(), 'image/png'))).toBe('NOT_FOUND')
    expect(await codeOf(service.remove(999_999))).toBe('NOT_FOUND')
    expect(objects.size).toBe(0)
  })
})
