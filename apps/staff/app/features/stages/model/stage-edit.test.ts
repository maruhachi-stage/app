import { describe, expect, it } from 'vitest'
import { POSTER_MAX_BYTES, posterFileError } from '~/features/stages/model/stage-edit'

describe('posterFileError', () => {
    it('JPEG・PNG・WebP で5MB以下なら使える', () => {
        expect(posterFileError({ type: 'image/webp', size: POSTER_MAX_BYTES })).toBeNull()
        expect(posterFileError({ type: 'image/gif', size: 1 })).toMatch('JPEG')
        expect(posterFileError({ type: 'image/png', size: POSTER_MAX_BYTES + 1 })).toMatch('5MB')
    })
})
