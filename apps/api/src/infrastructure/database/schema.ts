import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

const timestamp = (name: string) => integer(name, { mode: 'timestamp_ms' }).notNull().defaultNow()

const updatedTimestamp = (name: string) => timestamp(name).$onUpdateFn(() => new Date())

export const otpPurposeValues = ['login', 'register'] as const
export const screenSizeValues = ['large', 'medium', 'small'] as const
export const screeningTypeValues = ['movie', 'stage', 'event'] as const
export const screeningStatusValues = ['now_showing', 'coming_soon'] as const
export const reservationBookingTypeValues = ['member', 'guest'] as const
export const reservationStatusValues = ['pending', 'confirmed', 'cancelled'] as const
export const ticketTypeValues = ['general', 'university', 'highschool', 'child'] as const
export const staffAccountStatusValues = ['active', 'suspended'] as const
export const imageKindValues = ['static', 'dynamic'] as const

export const members = sqliteTable(
  'members',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    email: text('email').notNull(),
    name: text('name'),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [uniqueIndex('uq_members_email').on(table.email)],
)

export const otpTokens = sqliteTable(
  'otp_tokens',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    memberId: integer('member_id')
      .notNull()
      .references(() => members.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    purpose: text('purpose', { enum: otpPurposeValues }).notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    usedAt: integer('used_at', { mode: 'timestamp_ms' }),
    failedAttempts: integer('failed_attempts').notNull().default(0),
    lockedUntil: integer('locked_until', { mode: 'timestamp_ms' }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    index('idx_otp_member').on(table.memberId, table.purpose, table.createdAt),
    index('idx_otp_expires').on(table.expiresAt),
  ],
)

/** Customer sessions live in D1 because a Worker isolate can be discarded at any time. */
export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    data: text('data').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('idx_sessions_expires').on(table.expiresAt)],
)

export const screens = sqliteTable('screens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  size: text('size', { enum: screenSizeValues }).notNull(),
  totalSeats: integer('total_seats').notNull(),
  createdAt: timestamp('created_at'),
  updatedAt: updatedTimestamp('updated_at'),
})

/**
 * Internal operators. Role definitions live in src/domain/entities/staff-account.ts
 * because they are business rules rather than database rows.
 */
export const staffAccounts = sqliteTable(
  'staff_accounts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('user_id').notNull(),
    displayName: text('display_name').notNull(),
    email: text('email').notNull(),
    /** 平文のパスワードを保存する（変更前に作ったアカウントは scrypt ハッシュのまま）。 */
    passwordHash: text('password_hash').notNull(),
    roleId: integer('role_id').notNull(),
    status: text('status', { enum: staffAccountStatusValues }).notNull().default('active'),
    failedLoginCount: integer('failed_login_count').notNull().default(0),
    lockedUntil: integer('locked_until', { mode: 'timestamp_ms' }),
    lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    uniqueIndex('uq_staff_accounts_user_id').on(table.userId),
    uniqueIndex('uq_staff_accounts_email').on(table.email),
  ],
)

export const staffOtpChallenges = sqliteTable(
  'staff_otp_challenges',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    challengeTokenHash: text('challenge_token_hash').notNull(),
    staffAccountId: integer('staff_account_id')
      .notNull()
      .references(() => staffAccounts.id, { onDelete: 'cascade' }),
    otpHash: text('otp_hash').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    usedAt: integer('used_at', { mode: 'timestamp_ms' }),
    failedAttempts: integer('failed_attempts').notNull().default(0),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    uniqueIndex('uq_staff_otp_challenge_token').on(table.challengeTokenHash),
    index('idx_staff_otp_account').on(table.staffAccountId, table.createdAt),
  ],
)

export const staffSessions = sqliteTable(
  'staff_sessions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    tokenHash: text('token_hash').notNull(),
    staffAccountId: integer('staff_account_id')
      .notNull()
      .references(() => staffAccounts.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    revokedAt: integer('revoked_at', { mode: 'timestamp_ms' }),
    lastSeenAt: integer('last_seen_at', { mode: 'timestamp_ms' }),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    uniqueIndex('uq_staff_session_token').on(table.tokenHash),
    index('idx_staff_session_account').on(table.staffAccountId, table.expiresAt),
  ],
)

export const staffAuditLogs = sqliteTable(
  'staff_audit_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    staffAccountId: integer('staff_account_id').references(() => staffAccounts.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(),
    targetType: text('target_type'),
    targetId: text('target_id'),
    requestId: text('request_id'),
    ipAddress: text('ip_address'),
    metadata: text('metadata'),
    createdAt: timestamp('created_at'),
  },
  (table) => [index('idx_staff_audit_account').on(table.staffAccountId, table.createdAt)],
)

/**
 * サイトで使う画像の実体を1か所に集める。どこで使うかは参照する側が `xxx_image_id` で持つ。
 * - `static`: ロゴやアイコンのように決まった用途の画像。`key` で呼び出す
 * - `dynamic`: ポスターや座席表の背景のように、データに紐づく画像
 * `storage_key` は R2 のオブジェクトキー。`http` で始まる値は外部 URL として扱う。
 */
export const images = sqliteTable(
  'images',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    kind: text('kind', { enum: imageKindValues }).notNull().default('dynamic'),
    key: text('key'),
    storageKey: text('storage_key').notNull(),
    altText: text('alt_text'),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    uniqueIndex('uq_images_key').on(table.key),
    uniqueIndex('uq_images_storage_key').on(table.storageKey),
    check('ck_images_kind', sql`${table.kind} IN ('static', 'dynamic')`),
  ],
)

export const screenings = sqliteTable(
  'screenings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    type: text('type', { enum: screeningTypeValues }).notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    durationMin: integer('duration_min').notNull(),
    status: text('status', { enum: screeningStatusValues }).notNull(),
    playwright: text('playwright'),
    director: text('director'),
    posterImageId: integer('poster_image_id').references(() => images.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    index('idx_screenings_title').on(table.title),
    index('idx_screenings_type').on(table.type),
    index('idx_screenings_status').on(table.status),
  ],
)

export const schedules = sqliteTable(
  'schedules',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    screeningId: integer('screening_id')
      .notNull()
      .references(() => screenings.id, { onDelete: 'restrict' }),
    screenId: integer('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'restrict' }),
    startsAt: integer('starts_at', { mode: 'timestamp_ms' }).notNull(),
    endsAt: integer('ends_at', { mode: 'timestamp_ms' }).notNull(),
    isPublic: integer('is_public', { mode: 'boolean' }).notNull().default(true),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [index('idx_schedules_starts_at').on(table.startsAt)],
)

export const screenSeatLayouts = sqliteTable(
  'screen_seat_layouts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    screenId: integer('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'restrict' }),
    layoutVersion: integer('layout_version').notNull().default(1),
    backgroundImageId: integer('background_image_id').references(() => images.id, {
      onDelete: 'set null',
    }),
    aspectRatioWidth: integer('aspect_ratio_width').notNull(),
    aspectRatioHeight: integer('aspect_ratio_height').notNull(),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [uniqueIndex('uq_ssl_screen').on(table.screenId)],
)

export const seats = sqliteTable(
  'seats',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    screenId: integer('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'restrict' }),
    seatLayoutId: integer('seat_layout_id')
      .notNull()
      .references(() => screenSeatLayouts.id, { onDelete: 'cascade' }),
    rowLabel: text('row_label').notNull(),
    colNo: integer('col_no').notNull(),
    positionTopPct: real('position_top_pct').notNull(),
    positionLeftPct: real('position_left_pct').notNull(),
    seatWidthPct: real('seat_width_pct').notNull(),
    seatHeightPct: real('seat_height_pct').notNull(),
    hitRadiusPct: real('hit_radius_pct'),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    uniqueIndex('uq_seats_screen_row_col').on(table.screenId, table.rowLabel, table.colNo),
  ],
)

export const reservations = sqliteTable(
  'reservations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reservationCode: text('reservation_code').notNull(),
    scheduleId: integer('schedule_id')
      .notNull()
      .references(() => schedules.id, { onDelete: 'restrict' }),
    memberId: integer('member_id').references(() => members.id, { onDelete: 'restrict' }),
    bookingType: text('booking_type', { enum: reservationBookingTypeValues })
      .notNull()
      .default('member'),
    customerName: text('customer_name'),
    customerEmail: text('customer_email'),
    status: text('status', { enum: reservationStatusValues }).notNull().default('confirmed'),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }),
    totalPrice: integer('total_price').notNull(),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    uniqueIndex('uq_reservation_code').on(table.reservationCode),
    index('idx_reservations_member').on(table.memberId, table.createdAt),
  ],
)

export const reservationSeats = sqliteTable(
  'reservation_seats',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reservationId: integer('reservation_id')
      .notNull()
      .references(() => reservations.id, { onDelete: 'cascade' }),
    scheduleId: integer('schedule_id')
      .notNull()
      .references(() => schedules.id, { onDelete: 'restrict' }),
    seatId: integer('seat_id')
      .notNull()
      .references(() => seats.id, { onDelete: 'restrict' }),
    ticketType: text('ticket_type', { enum: ticketTypeValues }).notNull(),
    price: integer('price').notNull(),
    createdAt: timestamp('created_at'),
  },
  (table) => [uniqueIndex('uq_rs_schedule_seat').on(table.scheduleId, table.seatId)],
)
