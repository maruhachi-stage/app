import { describe, expect, it } from 'vitest'
import {
    addTag,
    POSTER_MAX_BYTES,
    posterFileError,
    TAG_LIMIT,
    tagSuggestions,
} from '~/features/stages/model/stage-edit'

describe('addTag', () => {
    it('前後の空白を除いて足し、空と重複は無視する', () => {
        expect(addTag(['SF'], '  家族向け ')).toEqual({ tags: ['SF', '家族向け'], error: null })
        expect(addTag(['SF'], ' ')).toEqual({ tags: ['SF'], error: null })
        expect(addTag(['SF'], 'SF')).toEqual({ tags: ['SF'], error: null })
    })

    it('長すぎるタグと上限を超えるタグは足さない', () => {
        expect(addTag([], 'あ'.repeat(21)).error).toMatch('20文字')
        const full = Array.from({ length: TAG_LIMIT }, (_, i) => `t${i}`)
        expect(addTag(full, 'new')).toEqual({ tags: full, error: 'タグは10個までです' })
    })
})

describe('tagSuggestions', () => {
    it('多く使われているタグから並べる', () => {
        const stages = [{ tags: ['SF', 'アクション'] }, { tags: ['アクション'] }, { tags: [] }]
        expect(tagSuggestions(stages)).toEqual(['アクション', 'SF'])
    })
})

describe('posterFileError', () => {
    it('JPEG・PNG・WebP で5MB以下なら使える', () => {
        expect(posterFileError({ type: 'image/webp', size: POSTER_MAX_BYTES })).toBeNull()
        expect(posterFileError({ type: 'image/gif', size: 1 })).toMatch('JPEG')
        expect(posterFileError({ type: 'image/png', size: POSTER_MAX_BYTES + 1 })).toMatch('5MB')
    })
})
