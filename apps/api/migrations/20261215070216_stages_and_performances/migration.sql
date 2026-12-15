-- 作品を stages、上映回を performances に改める。演劇の種別値は stage から play に変える。
-- 監督・脚本は関係者（parties / stage_credits）へ、種別ごとの項目は *_details へ移す。
-- 親テーブルを作り直すと子の ON DELETE が発火するため、ALTER と新規テーブルだけで移行する。

-- 1. 改名（他テーブルの FK は SQLite が新しい名前に書き換える）
ALTER TABLE `screenings` RENAME TO `stages`;--> statement-breakpoint
ALTER TABLE `stages` RENAME COLUMN `type` TO `kind`;--> statement-breakpoint
UPDATE `stages` SET `kind` = 'play' WHERE `kind` = 'stage';--> statement-breakpoint
ALTER TABLE `schedules` RENAME TO `performances`;--> statement-breakpoint
ALTER TABLE `performances` RENAME COLUMN `screening_id` TO `stage_id`;--> statement-breakpoint
ALTER TABLE `reservations` RENAME COLUMN `schedule_id` TO `performance_id`;--> statement-breakpoint
ALTER TABLE `reservation_seats` RENAME COLUMN `schedule_id` TO `performance_id`;--> statement-breakpoint

-- 2. インデックスを新しい名前で作り直す
DROP INDEX `idx_screenings_title`;--> statement-breakpoint
DROP INDEX `idx_screenings_type`;--> statement-breakpoint
DROP INDEX `idx_screenings_status`;--> statement-breakpoint
DROP INDEX `idx_schedules_starts_at`;--> statement-breakpoint
DROP INDEX `uq_rs_schedule_seat`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_stages_id_kind` ON `stages` (`id`,`kind`);--> statement-breakpoint
CREATE INDEX `idx_stages_title` ON `stages` (`title`);--> statement-breakpoint
CREATE INDEX `idx_stages_kind` ON `stages` (`kind`);--> statement-breakpoint
CREATE INDEX `idx_stages_status` ON `stages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_performances_starts_at` ON `performances` (`starts_at`);--> statement-breakpoint
CREATE INDEX `idx_performances_screen_starts` ON `performances` (`screen_id`,`starts_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_rs_performance_seat` ON `reservation_seats` (`performance_id`,`seat_id`);--> statement-breakpoint
CREATE INDEX `idx_reservations_performance` ON `reservations` (`performance_id`);--> statement-breakpoint

-- 3. 関係者と種別ごとの詳細のテーブル
CREATE TABLE `parties` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`name_kana` text,
	`image_id` integer,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_parties_image_id_images_id_fk` FOREIGN KEY (`image_id`) REFERENCES `images`(`id`) ON DELETE SET NULL,
	CONSTRAINT "ck_parties_kind" CHECK("kind" IN ('person', 'organization'))
);--> statement-breakpoint
CREATE TABLE `stage_credits` (
	`stage_id` integer NOT NULL,
	`party_id` integer NOT NULL,
	`role` text NOT NULL,
	`character_name` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `stage_credits_pk` PRIMARY KEY(`stage_id`, `party_id`, `role`),
	CONSTRAINT `fk_stage_credits_stage_id_stages_id_fk` FOREIGN KEY (`stage_id`) REFERENCES `stages`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_stage_credits_party_id_parties_id_fk` FOREIGN KEY (`party_id`) REFERENCES `parties`(`id`) ON DELETE RESTRICT,
	CONSTRAINT "ck_stage_credits_role" CHECK("role" IN ('director', 'playwright', 'screenwriter', 'cast', 'company', 'sponsor', 'organizer', 'other'))
);--> statement-breakpoint
CREATE TABLE `movie_details` (
	`stage_id` integer PRIMARY KEY,
	`kind` text DEFAULT 'movie' NOT NULL,
	`original_title` text,
	`rating` text,
	`release_date` integer,
	`country` text,
	`production_year` integer,
	`distributor` text,
	`genre` text,
	`format` text,
	`audio` text,
	`copyright` text,
	`trailer_url` text,
	`official_url` text,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_movie_details_stage` FOREIGN KEY (`stage_id`,`kind`) REFERENCES `stages`(`id`,`kind`) ON DELETE CASCADE,
	CONSTRAINT "ck_movie_details_kind" CHECK("kind" = 'movie'),
	CONSTRAINT "ck_movie_details_rating" CHECK("rating" IS NULL OR "rating" IN ('G', 'PG12', 'R15+', 'R18+'))
);--> statement-breakpoint
CREATE TABLE `play_details` (
	`stage_id` integer PRIMARY KEY,
	`kind` text DEFAULT 'play' NOT NULL,
	`genre` text,
	`act_count` integer,
	`intermission_min` integer,
	`min_age` integer,
	`has_late_entry` integer,
	`language` text,
	`official_url` text,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_play_details_stage` FOREIGN KEY (`stage_id`,`kind`) REFERENCES `stages`(`id`,`kind`) ON DELETE CASCADE,
	CONSTRAINT "ck_play_details_kind" CHECK("kind" = 'play')
);--> statement-breakpoint
CREATE TABLE `event_details` (
	`stage_id` integer PRIMARY KEY,
	`kind` text DEFAULT 'event' NOT NULL,
	`event_type` text,
	`is_live_streaming` integer DEFAULT false NOT NULL,
	`min_age` integer,
	`admission_note` text,
	`official_url` text,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_event_details_stage` FOREIGN KEY (`stage_id`,`kind`) REFERENCES `stages`(`id`,`kind`) ON DELETE CASCADE,
	CONSTRAINT "ck_event_details_kind" CHECK("kind" = 'event')
);--> statement-breakpoint
CREATE INDEX `idx_parties_name` ON `parties` (`name`);--> statement-breakpoint
CREATE INDEX `idx_stage_credits_party` ON `stage_credits` (`party_id`);--> statement-breakpoint

-- 4. 既存の作品すべてに、種別に合う詳細の行を作る
INSERT INTO `movie_details` (`stage_id`) SELECT `id` FROM `stages` WHERE `kind` = 'movie';--> statement-breakpoint
INSERT INTO `play_details` (`stage_id`) SELECT `id` FROM `stages` WHERE `kind` = 'play';--> statement-breakpoint
INSERT INTO `event_details` (`stage_id`) SELECT `id` FROM `stages` WHERE `kind` = 'event';--> statement-breakpoint

-- 5. 監督・脚本を関係者に移す。同じ名前は同じ人として1行にまとめ、seed と同じ順（作品順、監督→脚本）で登録する
INSERT INTO `parties` (`kind`, `name`)
	SELECT 'person', `name` FROM (
		SELECT TRIM(`director`) AS `name`, `id` * 2 AS `ord` FROM `stages` WHERE TRIM(COALESCE(`director`, '')) <> ''
		UNION ALL
		SELECT TRIM(`playwright`), `id` * 2 + 1 FROM `stages` WHERE TRIM(COALESCE(`playwright`, '')) <> ''
	)
	GROUP BY `name`
	ORDER BY MIN(`ord`);--> statement-breakpoint
INSERT INTO `stage_credits` (`stage_id`, `party_id`, `role`)
	SELECT `s`.`id`, `p`.`id`, 'director' FROM `stages` AS `s`
	JOIN `parties` AS `p` ON `p`.`name` = TRIM(`s`.`director`);--> statement-breakpoint
INSERT INTO `stage_credits` (`stage_id`, `party_id`, `role`)
	SELECT `s`.`id`, `p`.`id`, 'playwright' FROM `stages` AS `s`
	JOIN `parties` AS `p` ON `p`.`name` = TRIM(`s`.`playwright`);--> statement-breakpoint
ALTER TABLE `stages` DROP COLUMN `playwright`;--> statement-breakpoint
ALTER TABLE `stages` DROP COLUMN `director`;
