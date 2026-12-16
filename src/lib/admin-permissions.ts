// 관리자 권한 화면에서 쓰는 조회·저장 함수
import { asc, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { files, folderUserPermissions } from "@/db/schema";
import { isWithin } from "@/lib/permissions";

export type FolderSummary = {
  path: string;
  name: string;
  depth: number;
  /** 이 폴더에 바로 들어 있는 파일 수 */
  fileCount: number;
  /** 하위 폴더까지 합친 파일 수 */
  totalFileCount: number;
  /** 이 폴더에 직접 허용된 사용자 */
  directUsers: { id: string; name: string }[];
};

export type PermissionUser = {
  id: string;
  name: string;
  email: string;
  department: string | null;
  role: string;
};

/** 파일이 있는 모든 폴더와 그 상위 폴더를 경로 순서대로 돌려준다 (최상위 "/"는 빼고). */
export async function listFolderSummaries(): Promise<FolderSummary[]> {
  const [counts, grants] = await Promise.all([
    db.select({ folder: files.folder, n: count() }).from(files).groupBy(files.folder),
    db
      .select({ folder: folderUserPermissions.folder, id: user.id, name: user.name })
      .from(folderUserPermissions)
      .innerJoin(user, eq(user.id, folderUserPermissions.userId))
      .orderBy(asc(user.name)),
  ]);

  const direct = new Map(counts.map((c) => [c.folder, c.n]));
  const paths = new Set<string>();
  for (const { folder } of counts) {
    const parts = folder.split("/").filter(Boolean);
    for (let i = 1; i <= parts.length; i++) paths.add(`/${parts.slice(0, i).join("/")}`);
  }

  return [...paths]
    .sort((a, b) => a.localeCompare(b, "ko"))
    .map((path) => {
      const parts = path.split("/").filter(Boolean);
      return {
        path,
        name: parts.at(-1)!,
        depth: parts.length - 1,
        fileCount: direct.get(path) ?? 0,
        totalFileCount: counts
          .filter((c) => isWithin(c.folder, path))
          .reduce((sum, c) => sum + c.n, 0),
        directUsers: grants.filter((g) => g.folder === path).map(({ id, name }) => ({ id, name })),
      };
    });
}

export async function listPermissionUsers(): Promise<PermissionUser[]> {
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
    })
    .from(user)
    .orderBy(asc(user.role), asc(user.email));
}

/** 사용자별로, 이 폴더를 이미 허용하는 상위 폴더 권한 (예: /영업/캠퍼스 → /영업) */
export async function inheritedGrants(folder: string): Promise<Map<string, string>> {
  const rows = await db
    .select({ userId: folderUserPermissions.userId, folder: folderUserPermissions.folder })
    .from(folderUserPermissions);
  const inherited = new Map<string, string>();
  for (const row of rows) {
    if (row.folder !== folder && isWithin(folder, row.folder)) inherited.set(row.userId, row.folder);
  }
  return inherited;
}

/** 폴더 하나의 직접 허용 사용자를 주어진 목록으로 바꾼다. 관리자 계정은 권한 표가 필요 없어 무시한다. */
export async function setFolderUsers(folder: string, userIds: string[]): Promise<void> {
  // 실제로 있는 일반 계정만 남긴다 (없는 id나 관리자는 버린다)
  const allowed = userIds.length
    ? (
        await db
          .select({ id: user.id, role: user.role })
          .from(user)
          .where(inArray(user.id, userIds))
      )
        .filter((u) => u.role !== "admin")
        .map((u) => u.id)
    : [];

  await db.transaction(async (tx) => {
    await tx.delete(folderUserPermissions).where(eq(folderUserPermissions.folder, folder));
    if (allowed.length) {
      await tx.insert(folderUserPermissions).values(allowed.map((userId) => ({ userId, folder })));
    }
  });
}
