import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import { createDatabase } from '#infrastructure/database/database.js'
import { DrizzleMemberRepository } from '#infrastructure/repositories/drizzle-member-repository.js'
import { DrizzleSessionManager } from './drizzle-session-manager.js'
import { SecureTokenGenerator } from './secure-token-generator.js'

const d1 = (env as { DB: D1Database }).DB
const db = () => createDatabase({ DB: d1 })
const sessions = () => new DrizzleSessionManager(db(), new SecureTokenGenerator())

describe('DrizzleSessionManager', () => {
  it('トークンで会員を引き当て、破棄したトークンは使えなくする', async () => {
    const memberId = await new DrizzleMemberRepository(db()).getOrCreateByEmail(
      'session@example.com',
    )
    const token = await sessions().create({ memberId })

    expect(await sessions().find(token)).toEqual({ memberId })

    await sessions().destroy(token)
    expect(await sessions().find(token)).toBeNull()
  })

  it('DB にはトークンそのものを持たない', async () => {
    const memberId = await new DrizzleMemberRepository(db()).getOrCreateByEmail('hash@example.com')
    const token = await sessions().create({ memberId })
    const stored = await d1
      .prepare('SELECT COUNT(*) AS n FROM member_sessions WHERE token_hash = ?')
      .bind(token)
      .first<{ n: number }>()
    expect(stored?.n).toBe(0)
  })

  it('知らないトークンは null', async () => {
    expect(await sessions().find('unknown-token')).toBeNull()
  })
})
