// 계정이 어떤 폴더를 볼 수 있는지 정한다.
// - 관리자(role = "admin"): 모든 폴더
// - 그 밖의 계정: folder_user_permissions 표에서 직접 허용된 폴더와 그 하위 폴더
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { folderUserPermissions } from "@/db/schema";

export type Access = { all: true } | { all: false; folders: string[] };

type AccessUser = { id: string; role?: string | null };

export async function getAccess(user: AccessUser): Promise<Access> {
  if (user.role === "admin") return { all: true };

  const rows = await db
    .select({ folder: folderUserPermissions.folder })
    .from(folderUserPermissions)
    .where(eq(folderUserPermissions.userId, user.id));
  return { all: false, folders: rows.map((r) => r.folder) };
}

/** a가 b와 같거나 b의 하위 폴더인지 ("/영업/캠퍼스"는 "/영업" 안에 있다) */
export function isWithin(a: string, b: string): boolean {
  if (b === "/") return true;
  return a === b || a.startsWith(`${b}/`);
}

/** 이 폴더의 파일을 볼 수 있는지 */
export function canView(access: Access, folder: string): boolean {
  return access.all || access.folders.some((granted) => isWithin(folder, granted));
}

/**
 * 이 폴더를 열 수 있는지. 파일을 볼 수 없어도 안쪽에 볼 수 있는 하위 폴더가 있으면
 * 그곳까지 가는 길로 열어 준다 (이때 이 폴더의 파일은 보이지 않는다).
 */
export function canOpen(access: Access, folder: string): boolean {
  return canView(access, folder) || (!access.all && access.folders.some((granted) => isWithin(granted, folder)));
}
