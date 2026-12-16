import type { StaffStagePosterResponseDTO } from '#application/dto/staff-stage-dto.js'
import type { ImageStorage } from '#application/ports/image-storage.js'
import type { StaffStagePoster } from '#domain/entities/staff-stage.js'
import { AppError } from '#domain/errors/appError.js'
import type { StaffStageRepository } from '#domain/interfaces/repositories/staff-stage-repository.js'
import { imageUrl } from '#lib/format.js'

/** アップロードできる画像の上限（5MB）。 */
export const POSTER_MAX_BYTES = 5 * 1024 * 1024

/** 受け付ける形式と、ファイルの先頭にあるはずのバイト列。SVG はスクリプトを含められるので受けない。 */
const POSTER_TYPES = {
  'image/jpeg': { ext: 'jpg', matches: (b: Uint8Array) => startsWith(b, [0xff, 0xd8, 0xff]) },
  'image/png': {
    ext: 'png',
    matches: (b: Uint8Array) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  'image/webp': {
    ext: 'webp',
    matches: (b: Uint8Array) =>
      startsWith(b, [0x52, 0x49, 0x46, 0x46]) &&
      startsWith(b.subarray(8), [0x57, 0x45, 0x42, 0x50]),
  },
} as const

type PosterType = keyof typeof POSTER_TYPES

/** スタッフがアップロードした画像のキー。初期データの画像はほかでも使うため消さない。 */
const UPLOAD_PREFIX = 'uploads/stages/'

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  return signature.every((byte, index) => bytes[index] === byte)
}

/** 作品のポスター画像の差し替えと削除。 */
export class StaffStagePosterService {
  constructor(
    private readonly stages: StaffStageRepository,
    private readonly storage: ImageStorage,
    private readonly newId: () => string = () => crypto.randomUUID(),
  ) {}

  async replace(
    stageId: number,
    body: ArrayBuffer,
    contentType: string | null,
  ): Promise<StaffStagePosterResponseDTO> {
    const mimeType = (contentType ?? '').split(';')[0].trim() as PosterType
    const type = POSTER_TYPES[mimeType]
    if (!type) throw new AppError('UNSUPPORTED_MEDIA_TYPE', 'Poster must be JPEG, PNG or WebP')
    if (body.byteLength === 0) throw new AppError('VALIDATION_ERROR', 'Poster image is empty')
    if (body.byteLength > POSTER_MAX_BYTES) {
      throw new AppError('IMAGE_TOO_LARGE', 'Poster image must be 5MB or smaller')
    }
    if (!type.matches(new Uint8Array(body, 0, Math.min(body.byteLength, 12)))) {
      throw new AppError('UNSUPPORTED_MEDIA_TYPE', 'Poster content does not match its type')
    }
    await this.requireStage(stageId)

    const current = await this.stages.findPoster(stageId)
    const storageKey = `${UPLOAD_PREFIX}${stageId}/${this.newId()}.${type.ext}`
    await this.storage.put(storageKey, body, mimeType)
    try {
      await this.stages.setPoster(stageId, storageKey)
    } catch (error) {
      // DB に載らなかった画像は誰も参照しないので消しておく
      await this.storage.delete(storageKey).catch(() => undefined)
      throw error
    }
    if (current) await this.deleteUploaded(current)
    return { thumbnailUrl: imageUrl(storageKey) }
  }

  async remove(stageId: number): Promise<void> {
    await this.requireStage(stageId)
    const current = await this.stages.findPoster(stageId)
    if (!current) return
    await this.stages.clearPoster(stageId)
    await this.deleteUploaded(current)
  }

  private async requireStage(stageId: number): Promise<void> {
    if (!(await this.stages.findById(stageId))) throw new AppError('NOT_FOUND', 'Stage not found')
  }

  /** 前の画像は、スタッフがアップロードしたものだけ消す（R2 の削除に失敗しても参照は外れている）。 */
  private async deleteUploaded(poster: StaffStagePoster): Promise<void> {
    if (!poster.storageKey.startsWith(UPLOAD_PREFIX)) return
    await this.stages.deleteImage(poster.imageId)
    await this.storage.delete(poster.storageKey).catch(() => undefined)
  }
}
