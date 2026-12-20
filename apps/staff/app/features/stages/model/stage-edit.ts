/** アップロードできるポスター（API と同じ）。 */
export const POSTER_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const POSTER_MAX_BYTES = 5 * 1024 * 1024

/** ポスターをどうするか。選び直さなければ何もしない。 */
export type PosterChange = { kind: 'keep' } | { kind: 'replace'; file: File } | { kind: 'remove' }

/** ポスターに使えないファイルならその理由。使えれば null。 */
export function posterFileError(file: Pick<File, 'type' | 'size'>): string | null {
    if (!(POSTER_TYPES as readonly string[]).includes(file.type)) {
        return 'JPEG・PNG・WebP の画像を選んでください'
    }
    if (file.size > POSTER_MAX_BYTES) return '画像は5MB以下にしてください'
    return null
}
