import { and, eq, gt, isNull } from 'drizzle-orm'
import type { SessionManager } from '#application/ports/session-manager.js'
import type { TokenGenerator } from '#application/ports/token-generator.js'
import type { Database } from '#infrastructure/database/database.js'
import { memberSessions } from '#infrastructure/database/schema.js'
import type { SessionData } from '#types.js'

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

/**
 * Customer sessions are persisted in D1: a Worker isolate can be evicted at any
 * time, so in-memory state would lose the login on the next request.
 *
 * The cookie carries an opaque token and only its hash is stored, the same way
 * staff sessions work.
 */
export class DrizzleSessionManager implements SessionManager {
  constructor(
    private readonly db: Database,
    private readonly tokens: TokenGenerator,
  ) {}

  async find(token: string): Promise<SessionData | null> {
    const row = await this.db
      .select({ memberId: memberSessions.memberId })
      .from(memberSessions)
      .where(
        and(
          eq(memberSessions.tokenHash, this.tokens.hash(token)),
          isNull(memberSessions.revokedAt),
          gt(memberSessions.expiresAt, new Date()),
        ),
      )
      .get()
    return row ? { memberId: row.memberId } : null
  }

  async create(data: SessionData): Promise<string> {
    const token = this.tokens.create()
    await this.db.insert(memberSessions).values({
      tokenHash: this.tokens.hash(token),
      memberId: data.memberId,
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE_MS),
    })
    return token
  }

  async destroy(token: string): Promise<void> {
    await this.db
      .update(memberSessions)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(memberSessions.tokenHash, this.tokens.hash(token)),
          isNull(memberSessions.revokedAt),
        ),
      )
  }
}
