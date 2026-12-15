-- 会員の認証テーブルの名前をスタッフ側と揃え、会員セッションをスタッフと同じ構造にする。
-- スタッフアカウントは user_id を login_id に、role_id（コード側の番号）を role（キー）に改める。
-- staff_accounts を作り直すと子テーブルの ON DELETE（CASCADE / SET NULL）が発火するため、ALTER だけで移行する。

-- 1. 会員 OTP の改名
ALTER TABLE `otp_tokens` RENAME TO `member_otp_challenges`;--> statement-breakpoint
DROP INDEX `idx_otp_member`;--> statement-breakpoint
DROP INDEX `idx_otp_expires`;--> statement-breakpoint
CREATE INDEX `idx_member_otp_member` ON `member_otp_challenges` (`member_id`,`purpose`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_member_otp_expires` ON `member_otp_challenges` (`expires_at`);--> statement-breakpoint

-- 2. 会員セッションを作り直す。中身を JSON で持つ形からトークンのハッシュを持つ形に変わるため、
-- 既存のセッションは引き継がない（会員は次のアクセスで再ログインになる）。
DROP TABLE `sessions`;--> statement-breakpoint
CREATE TABLE `member_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`token_hash` text NOT NULL,
	`member_id` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`revoked_at` integer,
	`last_seen_at` integer,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_member_sessions_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_member_session_token` ON `member_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_member_session_member` ON `member_sessions` (`member_id`,`expires_at`);--> statement-breakpoint

-- 3. 会員のメールアドレスを小文字にそろえる（大文字小文字違いの重複があると一意制約で失敗する）
UPDATE `members` SET `email` = LOWER(TRIM(`email`));--> statement-breakpoint

-- 4. スタッフのログイン ID と権限
ALTER TABLE `staff_accounts` RENAME COLUMN `user_id` TO `login_id`;--> statement-breakpoint
DROP INDEX `uq_staff_accounts_user_id`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_staff_accounts_login_id` ON `staff_accounts` (`login_id`);--> statement-breakpoint
ALTER TABLE `staff_accounts` ADD `role` text DEFAULT 'viewer' NOT NULL CONSTRAINT `ck_staff_accounts_role` CHECK(`role` IN ('viewer', 'editor', 'administrator'));--> statement-breakpoint
UPDATE `staff_accounts` SET `role` = CASE `role_id` WHEN 99 THEN 'administrator' WHEN 20 THEN 'editor' ELSE 'viewer' END;--> statement-breakpoint
ALTER TABLE `staff_accounts` DROP COLUMN `role_id`;
