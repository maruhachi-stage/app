-- 座席表を seat_layouts に改め、座席数は座席の件数から数える。
-- 予約席はキャンセルや期限切れでも消さず、released_at を記録して履歴として残す。

-- 1. 座席表の改名とスクリーンの座席数の削除
ALTER TABLE `screen_seat_layouts` RENAME TO `seat_layouts`;--> statement-breakpoint
DROP INDEX `uq_ssl_screen`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_seat_layouts_screen` ON `seat_layouts` (`screen_id`);--> statement-breakpoint
ALTER TABLE `screens` DROP COLUMN `total_seats`;--> statement-breakpoint

-- 2. seats から screen_id を外し、reservation_seats に released_at を足す。
-- FK を持つ列は ALTER で消せないため作り直す。予約席が座席を RESTRICT で参照しているので、
-- 予約席も同時に作り直して、古い座席を参照する行が残らない順で入れ替える。
CREATE TABLE `__new_seats` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`seat_layout_id` integer NOT NULL,
	`row_label` text NOT NULL,
	`col_no` integer NOT NULL,
	`position_top_pct` real NOT NULL,
	`position_left_pct` real NOT NULL,
	`seat_width_pct` real NOT NULL,
	`seat_height_pct` real NOT NULL,
	`hit_radius_pct` real,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_seats_seat_layout_id_screen_seat_layouts_id_fk` FOREIGN KEY (`seat_layout_id`) REFERENCES `seat_layouts`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_seats` (`id`, `seat_layout_id`, `row_label`, `col_no`, `position_top_pct`, `position_left_pct`, `seat_width_pct`, `seat_height_pct`, `hit_radius_pct`, `created_at`)
	SELECT `id`, `seat_layout_id`, `row_label`, `col_no`, `position_top_pct`, `position_left_pct`, `seat_width_pct`, `seat_height_pct`, `hit_radius_pct`, `created_at` FROM `seats`;--> statement-breakpoint
CREATE TABLE `__new_reservation_seats` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`reservation_id` integer NOT NULL,
	`performance_id` integer NOT NULL,
	`seat_id` integer NOT NULL,
	`ticket_type` text NOT NULL,
	`price` integer NOT NULL,
	`released_at` integer,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `fk_reservation_seats_reservation_id_reservations_id_fk` FOREIGN KEY (`reservation_id`) REFERENCES `reservations`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_reservation_seats_schedule_id_schedules_id_fk` FOREIGN KEY (`performance_id`) REFERENCES `performances`(`id`) ON DELETE RESTRICT,
	CONSTRAINT `fk_reservation_seats_seat_id_seats_id_fk` FOREIGN KEY (`seat_id`) REFERENCES `__new_seats`(`id`) ON DELETE RESTRICT
);
--> statement-breakpoint
INSERT INTO `__new_reservation_seats` (`id`, `reservation_id`, `performance_id`, `seat_id`, `ticket_type`, `price`, `created_at`)
	SELECT `id`, `reservation_id`, `performance_id`, `seat_id`, `ticket_type`, `price`, `created_at` FROM `reservation_seats`;--> statement-breakpoint
DROP TABLE `reservation_seats`;--> statement-breakpoint
DROP TABLE `seats`;--> statement-breakpoint
ALTER TABLE `__new_seats` RENAME TO `seats`;--> statement-breakpoint
ALTER TABLE `__new_reservation_seats` RENAME TO `reservation_seats`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_seats_layout_row_col` ON `seats` (`seat_layout_id`,`row_label`,`col_no`);--> statement-breakpoint

-- 3. 期限切れの仮押さえが残していた席を手放した扱いにする（キャンセル分はこれまで行ごと消していた）
UPDATE `reservation_seats` SET `released_at` = cast((julianday('now') - 2440587.5)*86400000 as integer)
	WHERE `reservation_id` IN (
		SELECT `id` FROM `reservations`
		WHERE `status` = 'cancelled'
			OR (`status` = 'pending' AND `expires_at` <= cast((julianday('now') - 2440587.5)*86400000 as integer))
	);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_rs_active_seat` ON `reservation_seats` (`performance_id`,`seat_id`) WHERE released_at IS NULL;--> statement-breakpoint
CREATE INDEX `idx_rs_reservation` ON `reservation_seats` (`reservation_id`);--> statement-breakpoint
CREATE INDEX `idx_reservations_status_expires` ON `reservations` (`status`,`expires_at`);
