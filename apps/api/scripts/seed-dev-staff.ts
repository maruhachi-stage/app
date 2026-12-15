/**
 * Creates (or resets) a staff account with a well-known password in the LOCAL
 * D1 only, so that developers can log in to the staff app without running
 * `db:bootstrap-staff`.
 *
 * This deliberately does not go through `d1/seed.sql`: that file is applied to
 * the remote database on every deploy, and a known password must never reach
 * production. Like every staff account, the password is stored as plain text.
 *
 * Usage: npm run db:seed:dev-staff
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { StaffRoleKey } from '#domain/entities/staff-account.js'

const DEV_STAFF = {
  userId: 'admin',
  password: 'password',
  displayName: '開発用管理者',
  email: 'admin@maruhachi-stage.example',
  role: 'administrator' satisfies StaffRoleKey,
} as const

const sqlString = (value: string) => `'${value.replaceAll("'", "''")}'`

const sql = `INSERT INTO staff_accounts (login_id, display_name, email, password_hash, role, status)
VALUES (${sqlString(DEV_STAFF.userId)}, ${sqlString(DEV_STAFF.displayName)}, ${sqlString(DEV_STAFF.email)}, ${sqlString(DEV_STAFF.password)}, ${sqlString(DEV_STAFF.role)}, 'active')
ON CONFLICT(login_id) DO UPDATE SET
  display_name = excluded.display_name,
  email = excluded.email,
  password_hash = excluded.password_hash,
  role = excluded.role,
  status = 'active',
  failed_login_count = 0,
  locked_until = NULL;
`

const root = path.resolve(import.meta.dirname, '..')
const file = path.join('.wrangler', 'tmp', 'dev-staff.sql')
fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true })
fs.writeFileSync(path.join(root, file), sql, 'utf8')

try {
  // Fixed arguments only, so a single command string is safe to hand to the shell
  // (needed for npx on Windows).
  const result = spawnSync(`npx wrangler d1 execute maruhachi-stage-db --local --file=${file}`, {
    cwd: root,
    stdio: 'inherit',
    shell: true,
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
} finally {
  fs.rmSync(path.join(root, file), { force: true })
}

console.log(
  `[db:seed:dev-staff] ローカルD1に開発用スタッフを用意しました（ユーザーID: ${DEV_STAFF.userId} / パスワード: ${DEV_STAFF.password}）`,
)
