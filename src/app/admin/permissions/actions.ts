"use server";

import { redirect } from "next/navigation";
import { listFolderSummaries, setFolderUsers } from "@/lib/admin-permissions";
import { requireAdmin } from "@/lib/session";

/** 고른 폴더에 직접 허용할 사용자를 저장한다. 관리자만 실행할 수 있다. */
export async function saveFolderPermissions(formData: FormData) {
  const folder = String(formData.get("folder") ?? "");
  const returnTo = `/admin/permissions?folder=${encodeURIComponent(folder)}`;
  await requireAdmin(returnTo);

  // 실제로 있는 폴더에만 저장한다
  const folders = await listFolderSummaries();
  if (!folders.some((f) => f.path === folder)) redirect("/admin/permissions");

  const userIds = formData.getAll("userId").map(String);
  await setFolderUsers(folder, userIds);
  redirect(`${returnTo}&saved=1`);
}
