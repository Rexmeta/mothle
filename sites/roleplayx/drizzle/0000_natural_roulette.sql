CREATE TABLE `inquiries` (
	`request_id` text PRIMARY KEY NOT NULL,
	`received_at` integer NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`locale` text NOT NULL,
	`intent` text NOT NULL,
	`solution` text,
	`plan` text,
	`company` text NOT NULL,
	`team_size` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`message` text NOT NULL,
	`campaign` text NOT NULL,
	`consent` integer NOT NULL,
	`digest` text NOT NULL
);
