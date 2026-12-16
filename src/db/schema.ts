import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema.ts";

export const files = sqliteTable(
  "files",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** 파일 이름 (예: 보고서.pdf) */
    name: text("name").notNull(),
    /** 파일 종류, 소문자 확장자 (예: pdf, xlsx) */
    type: text("type").notNull(),
    /** 파일 크기, 바이트 단위 */
    size: integer("size").notNull(),
    /** 파일 설명 (선택) */
    description: text("description"),
    /** 파일이 들어 있는 폴더 경로 (예: /영업/캠퍼스) */
    folder: text("folder").notNull().default("/"),
  },
  (t) => [
    // 같은 폴더에 같은 이름의 파일은 하나만 존재한다
    uniqueIndex("files_folder_name_unique").on(t.folder, t.name),
  ],
);

export type FileRecord = typeof files.$inferSelect;
export type NewFileRecord = typeof files.$inferInsert;

/**
 * 사용자에게 직접 허용한 폴더. 폴더 권한은 그 아래 하위 폴더에도 적용된다
 * (예: "/영업" 권한이 있으면 "/영업/캠퍼스"도 볼 수 있다).
 * 관리자(user.role = "admin")는 이 표와 상관없이 모든 폴더를 본다.
 */
export const folderUserPermissions = sqliteTable(
  "folder_user_permissions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** 볼 수 있는 폴더 경로 (예: /영업) */
    folder: text("folder").notNull(),
  },
  (t) => [
    uniqueIndex("folder_user_permissions_user_folder_unique").on(t.userId, t.folder),
    index("folder_user_permissions_folder_idx").on(t.folder),
  ],
);
