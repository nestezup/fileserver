import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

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
