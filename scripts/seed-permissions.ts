// 사용자별 폴더 권한을 아래 표대로 맞춘다 (표에 있는 사용자의 다른 권한은 지운다). 여러 번 실행해도 된다.
// 대표(admin@example.com)는 role = "admin"이라 권한 표 없이 모든 폴더를 본다 (scripts/seed-accounts.ts).
// 운영 중에는 관리자 화면(/admin/permissions)에서 바꾸면 된다.
//
//   계정  | 공개 | 경영 | 영업 (+영업/캠퍼스) | 운영
//   임원  |  ○  |  ○  |                    |
//   영업  |  ○  |      |         ○          |
//   운영  |  ○  |      |                    |  ○
import { inArray } from "drizzle-orm";
import { user } from "../src/db/auth-schema.ts";
import { db } from "../src/db/index.ts";
import { folderUserPermissions } from "../src/db/schema.ts";

const permissions: Record<string, string[]> = {
  "exec@example.com": ["/공개", "/경영"],
  "sales@example.com": ["/공개", "/영업"],
  "ops@example.com": ["/공개", "/운영"],
};

const users = await db
  .select({ id: user.id, email: user.email })
  .from(user)
  .where(inArray(user.email, Object.keys(permissions)));
const idByEmail = new Map(users.map((u) => [u.email, u.id]));

const missing = Object.keys(permissions).filter((email) => !idByEmail.has(email));
if (missing.length) {
  console.error(`없는 계정: ${missing.join(", ")} — 먼저 npm run users:seed 를 실행하세요.`);
  process.exit(1);
}

await db.transaction(async (tx) => {
  await tx.delete(folderUserPermissions).where(inArray(folderUserPermissions.userId, [...idByEmail.values()]));
  await tx.insert(folderUserPermissions).values(
    Object.entries(permissions).flatMap(([email, folders]) =>
      folders.map((folder) => ({ userId: idByEmail.get(email)!, folder })),
    ),
  );
});

for (const [email, folders] of Object.entries(permissions)) {
  console.log(`${email}: ${folders.join(", ")} (하위 폴더 포함)`);
}
