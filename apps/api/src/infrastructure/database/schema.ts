import { sql } from 'drizzle-orm'
import {
  check,
  foreignKey,
  index,
  primaryKey,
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
export const stageKindValues = ['movie', 'play', 'event'] as const
export const stageStatusValues = ['now_showing', 'coming_soon'] as const
export const partyKindValues = ['person', 'organization'] as const
export const stageCreditRoleValues = [
  'director',
  'playwright',
  'screenwriter',
  'cast',
  'company',
  'sponsor',
  'organizer',
  'other',
] as const
export const movieRatingValues = ['G', 'PG12', 'R15+', 'R18+'] as const
export const reservationBookingTypeValues = ['member', 'guest'] as const
export const reservationStatusValues = ['pending', 'confirmed', 'cancelled'] as const
export const ticketTypeValues = ['general', 'university', 'highschool', 'child'] as const
export const staffAccountStatusValues = ['active', 'suspended'] as const
export const staffRoleValues = ['viewer', 'editor', 'administrator'] as const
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

/**
 * 会員の OTP。`token_hash` は6桁のコードのハッシュで、会員が違えば同じ値になり得るため一意にしない。
 */
export const memberOtpChallenges = sqliteTable(
  'member_otp_challenges',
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
    index('idx_member_otp_member').on(table.memberId, table.purpose, table.createdAt),
    index('idx_member_otp_expires').on(table.expiresAt),
  ],
)

/**
 * 会員のセッション。Worker の isolate はいつ捨てられるか分からないため D1 に持つ。
 * Cookie には生のトークンを渡し、DB にはそのハッシュだけを持つ（スタッフと同じ構造）。
 */
export const memberSessions = sqliteTable(
  'member_sessions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    tokenHash: text('token_hash').notNull(),
    memberId: integer('member_id')
      .notNull()
      .references(() => members.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    revokedAt: integer('revoked_at', { mode: 'timestamp_ms' }),
    lastSeenAt: integer('last_seen_at', { mode: 'timestamp_ms' }),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    uniqueIndex('uq_member_session_token').on(table.tokenHash),
    index('idx_member_session_member').on(table.memberId, table.expiresAt),
  ],
)

export const screens = sqliteTable('screens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  size: text('size', { enum: screenSizeValues }).notNull(),
  createdAt: timestamp('created_at'),
  updatedAt: updatedTimestamp('updated_at'),
})

/**
 * Internal operators. The permissions of each role live in
 * src/domain/entities/staff-account.ts because they are business rules rather
 * than database rows; the table stores the role key.
 */
export const staffAccounts = sqliteTable(
  'staff_accounts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    loginId: text('login_id').notNull(),
    displayName: text('display_name').notNull(),
    email: text('email').notNull(),
    /** 平文のパスワードを保存する（変更前に作ったアカウントは scrypt ハッシュのまま）。 */
    passwordHash: text('password_hash').notNull(),
    role: text('role', { enum: staffRoleValues }).notNull().default('viewer'),
    status: text('status', { enum: staffAccountStatusValues }).notNull().default('active'),
    failedLoginCount: integer('failed_login_count').notNull().default(0),
    lockedUntil: integer('locked_until', { mode: 'timestamp_ms' }),
    lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    uniqueIndex('uq_staff_accounts_login_id').on(table.loginId),
    uniqueIndex('uq_staff_accounts_email').on(table.email),
    check('ck_staff_accounts_role', sql`${table.role} IN ('viewer', 'editor', 'administrator')`),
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

/** 作品（映画・演劇・イベント）の共通項目。種別ごとの項目は `*_details` に持つ。 */
export const stages = sqliteTable(
  'stages',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    kind: text('kind', { enum: stageKindValues }).notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    durationMin: integer('duration_min').notNull(),
    status: text('status', { enum: stageStatusValues }).notNull(),
    posterImageId: integer('poster_image_id').references(() => images.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    /** 種別ごとの詳細テーブルが (id, kind) で参照し、種別の食い違いを防ぐ。 */
    uniqueIndex('uq_stages_id_kind').on(table.id, table.kind),
    index('idx_stages_title').on(table.title),
    index('idx_stages_kind').on(table.kind),
    index('idx_stages_status').on(table.status),
  ],
)

export const movieDetails = sqliteTable(
  'movie_details',
  {
    stageId: integer('stage_id').primaryKey(),
    kind: text('kind', { enum: ['movie'] })
      .notNull()
      .default('movie'),
    originalTitle: text('original_title'),
    rating: text('rating', { enum: movieRatingValues }),
    releaseDate: integer('release_date', { mode: 'timestamp_ms' }),
    country: text('country'),
    productionYear: integer('production_year'),
    distributor: text('distributor'),
    genre: text('genre'),
    format: text('format'),
    audio: text('audio'),
    copyright: text('copyright'),
    trailerUrl: text('trailer_url'),
    officialUrl: text('official_url'),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    foreignKey({
      name: 'fk_movie_details_stage',
      columns: [table.stageId, table.kind],
      foreignColumns: [stages.id, stages.kind],
    }).onDelete('cascade'),
    check('ck_movie_details_kind', sql`${table.kind} = 'movie'`),
    check(
      'ck_movie_details_rating',
      sql`${table.rating} IS NULL OR ${table.rating} IN ('G', 'PG12', 'R15+', 'R18+')`,
    ),
  ],
)

export const playDetails = sqliteTable(
  'play_details',
  {
    stageId: integer('stage_id').primaryKey(),
    kind: text('kind', { enum: ['play'] })
      .notNull()
      .default('play'),
    genre: text('genre'),
    actCount: integer('act_count'),
    intermissionMin: integer('intermission_min'),
    minAge: integer('min_age'),
    hasLateEntry: integer('has_late_entry', { mode: 'boolean' }),
    language: text('language'),
    officialUrl: text('official_url'),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    foreignKey({
      name: 'fk_play_details_stage',
      columns: [table.stageId, table.kind],
      foreignColumns: [stages.id, stages.kind],
    }).onDelete('cascade'),
    check('ck_play_details_kind', sql`${table.kind} = 'play'`),
  ],
)

export const eventDetails = sqliteTable(
  'event_details',
  {
    stageId: integer('stage_id').primaryKey(),
    kind: text('kind', { enum: ['event'] })
      .notNull()
      .default('event'),
    eventType: text('event_type'),
    isLiveStreaming: integer('is_live_streaming', { mode: 'boolean' }).notNull().default(false),
    minAge: integer('min_age'),
    admissionNote: text('admission_note'),
    officialUrl: text('official_url'),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    foreignKey({
      name: 'fk_event_details_stage',
      columns: [table.stageId, table.kind],
      foreignColumns: [stages.id, stages.kind],
    }).onDelete('cascade'),
    check('ck_event_details_kind', sql`${table.kind} = 'event'`),
  ],
)

/** 作品に関わる人や団体。同じ人・団体を複数の作品から参照する。 */
export const parties = sqliteTable(
  'parties',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    kind: text('kind', { enum: partyKindValues }).notNull(),
    name: text('name').notNull(),
    nameKana: text('name_kana'),
    imageId: integer('image_id').references(() => images.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    index('idx_parties_name').on(table.name),
    check('ck_parties_kind', sql`${table.kind} IN ('person', 'organization')`),
  ],
)

/** 監督・出演・脚本・劇団・後援・主催など、作品と関係者の結びつき。 */
export const stageCredits = sqliteTable(
  'stage_credits',
  {
    stageId: integer('stage_id')
      .notNull()
      .references(() => stages.id, { onDelete: 'cascade' }),
    partyId: integer('party_id')
      .notNull()
      .references(() => parties.id, { onDelete: 'restrict' }),
    role: text('role', { enum: stageCreditRoleValues }).notNull(),
    characterName: text('character_name'),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.stageId, table.partyId, table.role] }),
    index('idx_stage_credits_party').on(table.partyId),
    check(
      'ck_stage_credits_role',
      sql`${table.role} IN ('director', 'playwright', 'screenwriter', 'cast', 'company', 'sponsor', 'organizer', 'other')`,
    ),
  ],
)

/** スタッフが作品に付ける自由入力のタグ（管理画面の整理用）。 */
export const stageTags = sqliteTable(
  'stage_tags',
  {
    stageId: integer('stage_id')
      .notNull()
      .references(() => stages.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.stageId, table.name] }),
    index('idx_stage_tags_name').on(table.name),
  ],
)

/** 公演回。作品をどのスクリーンでいつ上映・上演するか。 */
export const performances = sqliteTable(
  'performances',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    stageId: integer('stage_id')
      .notNull()
      .references(() => stages.id, { onDelete: 'restrict' }),
    screenId: integer('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'restrict' }),
    startsAt: integer('starts_at', { mode: 'timestamp_ms' }).notNull(),
    endsAt: integer('ends_at', { mode: 'timestamp_ms' }).notNull(),
    isPublic: integer('is_public', { mode: 'boolean' }).notNull().default(true),
    createdAt: timestamp('created_at'),
    updatedAt: updatedTimestamp('updated_at'),
  },
  (table) => [
    index('idx_performances_starts_at').on(table.startsAt),
    index('idx_performances_screen_starts').on(table.screenId, table.startsAt),
  ],
)

/** スクリーンの座席表。予約確定時に `layout_version` で表示中の座席表と照合する。 */
export const seatLayouts = sqliteTable(
  'seat_layouts',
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
  (table) => [uniqueIndex('uq_seat_layouts_screen').on(table.screenId)],
)

export const seats = sqliteTable(
  'seats',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    seatLayoutId: integer('seat_layout_id')
      .notNull()
      .references(() => seatLayouts.id, { onDelete: 'cascade' }),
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
    uniqueIndex('uq_seats_layout_row_col').on(table.seatLayoutId, table.rowLabel, table.colNo),
  ],
)

export const reservations = sqliteTable(
  'reservations',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reservationCode: text('reservation_code').notNull(),
    performanceId: integer('performance_id')
      .notNull()
      .references(() => performances.id, { onDelete: 'restrict' }),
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
    index('idx_reservations_performance').on(table.performanceId),
    index('idx_reservations_status_expires').on(table.status, table.expiresAt),
  ],
)

export const reservationSeats = sqliteTable(
  'reservation_seats',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reservationId: integer('reservation_id')
      .notNull()
      .references(() => reservations.id, { onDelete: 'cascade' }),
    performanceId: integer('performance_id')
      .notNull()
      .references(() => performances.id, { onDelete: 'restrict' }),
    seatId: integer('seat_id')
      .notNull()
      .references(() => seats.id, { onDelete: 'restrict' }),
    ticketType: text('ticket_type', { enum: ticketTypeValues }).notNull(),
    price: integer('price').notNull(),
    /** キャンセルや期限切れで席を手放した日時。null の行だけが席を占有する。 */
    releasedAt: integer('released_at', { mode: 'timestamp_ms' }),
    createdAt: timestamp('created_at'),
  },
  (table) => [
    /** 占有中の行だけに効く一意制約。手放した行は履歴として残る。 */
    uniqueIndex('uq_rs_active_seat')
      .on(table.performanceId, table.seatId)
      .where(sql`released_at IS NULL`),
    index('idx_rs_reservation').on(table.reservationId),
  ],
)
