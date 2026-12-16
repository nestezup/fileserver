CREATE TABLE `folder_user_permissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` text NOT NULL,
	`folder` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `folder_user_permissions_user_folder_unique` ON `folder_user_permissions` (`userId`,`folder`);--> statement-breakpoint
CREATE INDEX `folder_user_permissions_folder_idx` ON `folder_user_permissions` (`folder`);--> statement-breakpoint
-- 기존 부서별 권한을 그 부서의 각 사용자에게 직접 권한으로 옮긴다 (관리자는 권한 표가 필요 없다)
INSERT INTO `folder_user_permissions` (`userId`, `folder`)
SELECT u.`id`, p.`folder`
FROM `folder_permissions` p
JOIN `user` u ON u.`department` = p.`department`
WHERE u.`role` <> 'admin';
