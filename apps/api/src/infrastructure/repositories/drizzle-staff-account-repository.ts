import { desc, eq } from 'drizzle-orm'
import type { Database } from '#infrastructure/database/database.js'
import { staffAccounts } from '#infrastructure/database/schema.js'
import {
  getStaffRoleId,
  getStaffRoleKey,
  type StaffAccount,
  type StaffAccountWithPassword,
} from '#domain/entities/staff-account.js'
import type {
  CreateStaffAccountInput,
  StaffAccountRepository,
  UpdateStaffAccountInput,
} from '#domain/interfaces/repositories/staff-account-repository.js'

type StaffAccountRow = typeof staffAccounts.$inferSelect

/** 権限は DB ではキーで持ち、アプリでは ID で扱う。未知の ID は書き込ませない。 */
function toRoleKey(roleId: number) {
  const key = getStaffRoleKey(roleId)
  if (!key) throw new Error(`Unknown staff role ID: ${roleId}`)
  return key
}

/** 入力の userId / roleId を、DB の login_id / role に読み替える。 */
function toColumns<T extends { userId?: string; roleId?: number }>(input: T) {
  const { userId, roleId, ...rest } = input
  return {
    ...rest,
    ...(userId === undefined ? {} : { loginId: userId }),
    ...(roleId === undefined ? {} : { role: toRoleKey(roleId) }),
  }
}

export class DrizzleStaffAccountRepository implements StaffAccountRepository {
  constructor(private readonly db: Database) {}

  async findById(id: number): Promise<StaffAccountWithPassword | null> {
    const [row] = await this.db
      .select()
      .from(staffAccounts)
      .where(eq(staffAccounts.id, id))
      .limit(1)
    return row ? this.withPassword(row) : null
  }

  async findByUserId(userId: string): Promise<StaffAccountWithPassword | null> {
    const [row] = await this.db
      .select()
      .from(staffAccounts)
      .where(eq(staffAccounts.loginId, userId))
      .limit(1)
    return row ? this.withPassword(row) : null
  }

  async findAll(): Promise<StaffAccount[]> {
    const rows = await this.db.select().from(staffAccounts).orderBy(desc(staffAccounts.createdAt))
    return rows.map((row) => this.account(row))
  }

  async create(input: CreateStaffAccountInput): Promise<number> {
    const row = await this.db
      .insert(staffAccounts)
      .values({ ...toColumns(input), loginId: input.userId, role: toRoleKey(input.roleId) })
      .returning({ id: staffAccounts.id })
      .get()
    if (!row) throw new Error('Failed to create staff account')
    return row.id
  }

  async update(id: number, input: UpdateStaffAccountInput): Promise<void> {
    await this.db.update(staffAccounts).set(toColumns(input)).where(eq(staffAccounts.id, id))
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.db.update(staffAccounts).set({ passwordHash }).where(eq(staffAccounts.id, id))
  }

  async recordLoginFailure(
    id: number,
    failedLoginCount: number,
    lockedUntil: Date | null,
  ): Promise<void> {
    await this.db
      .update(staffAccounts)
      .set({ failedLoginCount, lockedUntil })
      .where(eq(staffAccounts.id, id))
  }

  async recordLoginSuccess(id: number, lastLoginAt: Date): Promise<void> {
    await this.db
      .update(staffAccounts)
      .set({ failedLoginCount: 0, lockedUntil: null, lastLoginAt })
      .where(eq(staffAccounts.id, id))
  }

  private account(row: StaffAccountRow): StaffAccount {
    return {
      id: row.id,
      userId: row.loginId,
      displayName: row.displayName,
      email: row.email,
      roleId: getStaffRoleId(row.role),
      status: row.status,
      failedLoginCount: row.failedLoginCount,
      lockedUntil: row.lockedUntil,
      lastLoginAt: row.lastLoginAt,
    }
  }

  private withPassword(row: StaffAccountRow): StaffAccountWithPassword {
    return { ...this.account(row), passwordHash: row.passwordHash }
  }
}
