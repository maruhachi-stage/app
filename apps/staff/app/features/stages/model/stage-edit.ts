/** 作品に付けられるタグの数と長さ（API と同じ）。 */
export const TAG_LIMIT = 10
export const TAG_MAX_LENGTH = 20

/**
 * 入力されたタグを足す。前後の空白は除き、空・重複・上限超えは足さない。
 * 足せなかった理由があればメッセージを返す。
 */
export function addTag(
    tags: readonly string[],
    input: string,
): { tags: string[]; error: string | null } {
    const name = input.trim()
    if (!name || tags.includes(name)) return { tags: [...tags], error: null }
    if (name.length > TAG_MAX_LENGTH) {
        return { tags: [...tags], error: `タグは${TAG_MAX_LENGTH}文字以内で入力してください` }
    }
    if (tags.length >= TAG_LIMIT) {
        return { tags: [...tags], error: `タグは${TAG_LIMIT}個までです` }
    }
    return { tags: [...tags, name], error: null }
}

/** 全作品のタグを、多く使われている順に並べた入力候補。 */
export function tagSuggestions(stages: readonly { tags: readonly string[] }[]): string[] {
    const counts = new Map<string, number>()
    for (const tag of stages.flatMap((stage) => stage.tags)) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
    return [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'))
        .map(([tag]) => tag)
}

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
