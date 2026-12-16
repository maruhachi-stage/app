CREATE TABLE `stage_tags` (
	`stage_id` integer NOT NULL,
	`name` text NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `stage_tags_pk` PRIMARY KEY(`stage_id`, `name`),
	CONSTRAINT `fk_stage_tags_stage_id_stages_id_fk` FOREIGN KEY (`stage_id`) REFERENCES `stages`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX `idx_stage_tags_name` ON `stage_tags` (`name`);