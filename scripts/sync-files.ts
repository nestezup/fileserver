// data/shared 아래의 모든 파일을 읽어 files 표에 올린다.
// 같은 폴더 + 이름의 파일은 새로 넣지 않고 종류·크기만 갱신하므로 여러 번 실행해도 중복되지 않는다.
// 설명(description)은 사람이 적는 칸이라 덮어쓰지 않는다.
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@libsql/client";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { files } from "../src/db/schema.ts";

const root = path.resolve(process.env.FILES_ROOT ?? "data/shared");
const db = drizzle(createClient({ url: process.env.DATABASE_URL ?? "file:local.db" }));

// 운영체제마다 한글 파일 이름의 유니코드 형태가 다를 수 있어 NFC로 맞춘다
const nfc = (s: string) => s.normalize("NFC");

const entries = await readdir(root, { recursive: true, withFileTypes: true });
const rows = [];
for (const entry of entries) {
  if (!entry.isFile()) continue;
  const fullPath = path.join(entry.parentPath, entry.name);
  const relDir = path.relative(root, entry.parentPath).split(path.sep).join("/");
  const ext = path.extname(entry.name).slice(1).toLowerCase();
  rows.push({
    name: nfc(entry.name),
    type: ext || "unknown",
    size: (await stat(fullPath)).size,
    folder: nfc(relDir ? `/${relDir}` : "/"),
  });
}

const before = await db.$count(files);
if (rows.length > 0) {
  await db
    .insert(files)
    .values(rows)
    .onConflictDoUpdate({
      target: [files.folder, files.name],
      set: { type: sql`excluded.type`, size: sql`excluded.size` },
    });
}
const after = await db.$count(files);

console.log(`읽은 파일: ${rows.length}개 (${root})`);
console.log(`새로 추가: ${after - before}개, 이미 있어 갱신: ${rows.length - (after - before)}개`);
console.log(`DB의 전체 파일 수: ${after}개`);
