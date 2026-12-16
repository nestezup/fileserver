CREATE TABLE `folder_permissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`department` text NOT NULL,
	`folder` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `folder_permissions_department_folder_unique` ON `folder_permissions` (`department`,`folder`);--> statement-breakpoint
ALTER TABLE `user` ADD `role` text DEFAULT 'member' NOT NULL;