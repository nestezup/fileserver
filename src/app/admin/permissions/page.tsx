import Link from "next/link";
import { Suspense } from "react";
import {
  inheritedGrants,
  listFolderSummaries,
  listPermissionUsers,
  type FolderSummary,
  type PermissionUser,
} from "@/lib/admin-permissions";
import { requireAdmin } from "@/lib/session";
import { saveFolderPermissions } from "./actions";
import { SubmitButton } from "./submit-button";

export const metadata = { title: "폴더 권한 | 한빛 파일 서버" };

export default function PermissionsPage({ searchParams }: PageProps<"/admin/permissions">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <header className="mb-8">
        <Link
          href="/files"
          className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          ← 파일 목록
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          폴더 권한
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          폴더를 고르고 볼 수 있는 사용자를 체크하세요. 폴더 권한은 하위 폴더에도 적용되고,
          관리자는 모든 폴더를 봅니다.
        </p>
      </header>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />}>
        <PermissionsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PermissionsView({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = typeof params.folder === "string" ? params.folder.normalize("NFC") : undefined;
  await requireAdmin(
    requested ? `/admin/permissions?folder=${encodeURIComponent(requested)}` : "/admin/permissions",
  );

  const [folders, users] = await Promise.all([listFolderSummaries(), listPermissionUsers()]);
  const selected = folders.find((f) => f.path === requested) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <FolderTable folders={folders} selectedPath={selected?.path} />
      {selected ? (
        <FolderEditor folder={selected} users={users} saved={params.saved === "1"} />
      ) : (
        <p className="self-start rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          왼쪽에서 폴더를 고르면 사용자를 체크할 수 있습니다.
        </p>
      )}
    </div>
  );
}

function FolderTable({ folders, selectedPath }: { folders: FolderSummary[]; selectedPath?: string }) {
  return (
    <div className="self-start overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">폴더</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">파일 수</th>
            <th scope="col" className="px-4 py-3 font-medium">직접 허용된 사용자</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {folders.map((folder) => {
            const isSelected = folder.path === selectedPath;
            return (
              <tr key={folder.path} className={isSelected ? "bg-blue-50 dark:bg-blue-950/40" : undefined}>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/permissions?folder=${encodeURIComponent(folder.path)}`}
                    aria-current={isSelected ? "true" : undefined}
                    className="inline-flex items-center gap-2 font-medium text-zinc-900 hover:text-blue-600 hover:underline dark:text-zinc-50 dark:hover:text-blue-400"
                    style={{ paddingLeft: `${folder.depth * 1.25}rem` }}
                  >
                    <span aria-hidden="true">{folder.depth > 0 ? "└ 📁" : "📁"}</span>
                    {folder.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                  {folder.fileCount}
                  {folder.totalFileCount !== folder.fileCount && (
                    <span className="text-xs text-zinc-400"> (하위 포함 {folder.totalFileCount})</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {folder.directUsers.length ? (
                    <ul className="flex flex-wrap gap-1">
                      {folder.directUsers.map((u) => (
                        <li
                          key={u.id}
                          className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          {u.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-zinc-400">없음</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

async function FolderEditor({
  folder,
  users,
  saved,
}: {
  folder: FolderSummary;
  users: PermissionUser[];
  saved: boolean;
}) {
  const inherited = await inheritedGrants(folder.path);
  const direct = new Set(folder.directUsers.map((u) => u.id));

  return (
    <section
      aria-labelledby="editor-heading"
      className="self-start rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 id="editor-heading" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {folder.path}
      </h2>
      <p className="mt-1 text-sm text-zinc-500">이 폴더를 볼 수 있는 사용자를 체크하세요.</p>

      {saved && (
        <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
          저장했습니다.
        </p>
      )}

      {/* key: 저장 뒤 다른 폴더를 고르면 체크 상태를 새로 그린다 */}
      <form key={folder.path} action={saveFolderPermissions} className="mt-5">
        <input type="hidden" name="folder" value={folder.path} />
        <fieldset>
          <legend className="sr-only">{folder.path} 폴더를 볼 수 있는 사용자</legend>
          <ul className="space-y-2">
            {users.map((u) => {
              const isAdmin = u.role === "admin";
              const from = inherited.get(u.id);
              return (
                <li key={u.id}>
                  <label
                    className={`flex items-start gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800 ${
                      isAdmin ? "opacity-70" : "cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="userId"
                      value={u.id}
                      defaultChecked={isAdmin || direct.has(u.id)}
                      disabled={isAdmin}
                      className="mt-1 size-4 accent-blue-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-medium text-zinc-900 dark:text-zinc-50">
                        {u.name}
                        {u.department && (
                          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {u.department}
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-zinc-500">{u.email}</span>
                      {isAdmin && (
                        <span className="mt-1 block text-xs text-zinc-500">관리자는 모든 폴더를 봅니다.</span>
                      )}
                      {!isAdmin && from && (
                        <span className="mt-1 block text-xs text-amber-700 dark:text-amber-400">
                          상위 폴더 {from}에서 이미 허용돼 체크를 풀어도 볼 수 있습니다.
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <div className="mt-5 flex justify-end">
          <SubmitButton />
        </div>
      </form>
    </section>
  );
}
