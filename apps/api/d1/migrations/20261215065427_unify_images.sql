-- 画像を images に一元化する。使う側が xxx_image_id で参照し、images は持ち主を持たない。
-- 親テーブルを作り直すと子の ON DELETE が発火するため、ALTER だけで移行する。

-- 1. 作品のポスターを、これまで先頭に表示していた画像で埋める
ALTER TABLE `screenings` ADD `poster_image_id` integer REFERENCES images(id) ON DELETE SET NULL;--> statement-breakpoint
UPDATE `screenings` SET `poster_image_id` = (
	SELECT `i`.`id` FROM `images` AS `i`
	WHERE `i`.`entity_type` = 'screening' AND `i`.`entity_id` = `screenings`.`id`
	ORDER BY `i`.`display_order`, `i`.`id`
	LIMIT 1
);--> statement-breakpoint

-- 2. images から持ち主の列を外し、種別・呼び出しキー・代替テキストを足す
DROP INDEX `idx_images_entity`;--> statement-breakpoint
ALTER TABLE `images` DROP COLUMN `entity_type`;--> statement-breakpoint
ALTER TABLE `images` DROP COLUMN `entity_id`;--> statement-breakpoint
ALTER TABLE `images` DROP COLUMN `display_order`;--> statement-breakpoint
ALTER TABLE `images` RENAME COLUMN `file_name` TO `storage_key`;--> statement-breakpoint
ALTER TABLE `images` ADD `kind` text DEFAULT 'dynamic' NOT NULL CONSTRAINT `ck_images_kind` CHECK(`kind` IN ('static', 'dynamic'));--> statement-breakpoint
ALTER TABLE `images` ADD `key` text;--> statement-breakpoint
ALTER TABLE `images` ADD `alt_text` text;--> statement-breakpoint

-- 3. 座席表の背景 URL を images に登録し、id で参照する
INSERT INTO `images` (`storage_key`)
	SELECT DISTINCT `background_image_url` FROM `screen_seat_layouts`
	WHERE `background_image_url` NOT IN (SELECT `storage_key` FROM `images`);--> statement-breakpoint
ALTER TABLE `screen_seat_layouts` ADD `background_image_id` integer REFERENCES images(id) ON DELETE SET NULL;--> statement-breakpoint
UPDATE `screen_seat_layouts` SET `background_image_id` = (
	SELECT `id` FROM `images` WHERE `storage_key` = `screen_seat_layouts`.`background_image_url`
);--> statement-breakpoint
ALTER TABLE `screen_seat_layouts` DROP COLUMN `background_image_url`;--> statement-breakpoint

CREATE UNIQUE INDEX `uq_images_key` ON `images` (`key`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_images_storage_key` ON `images` (`storage_key`);
