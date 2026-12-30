ALTER TABLE `inquiries` ADD `follow_up` text;--> statement-breakpoint
ALTER TABLE `inquiries` ADD `note` text;--> statement-breakpoint
ALTER TABLE `inquiries` ADD `revision` integer DEFAULT 0 NOT NULL;