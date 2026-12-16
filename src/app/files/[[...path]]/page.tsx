import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fileHref, folderHref, formatSize, getFolderListing, toFolderPath } from "@/lib/files";
import { getAccess } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";

export const metadata = { title: "파일 목록 | 한빛 파일 서버" };

export default function FilesPage({ params }: PageProps<"/files/[[...path]]">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <header className="mb-8">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          ← 한빛 파일 서버
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          파일 목록
        </h1>
      </header>
      <Suspense fallback={<ListingSkeleton />}>
        <FolderView params={params} />
      </Suspense>
    </main>
  );
}

async function FolderView({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path: segments } = await params;
  const folderPath = toFolderPath(segments);

  const session = await requireSession(folderHref(folderPath));

  const access = await getAccess(session.user);
  const listing = await getFolderListing(folderPath, access);
  if (!listing) notFound();

  const crumbs = folderPath.split("/").filter(Boolean);
  const isEmpty = listing.folders.length === 0 && listing.files.length === 0;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-end gap-3 text-sm text-zinc-600 dark:text-zinc-400">
        <span>
          <span className="font-medium text-zinc-900 dark:text-zinc-50">{session.user.name}</span>
          {session.user.department && <> · {session.user.department}</>} ({session.user.email})
        </span>
        {session.user.role === "admin" && (
          <Link
            href="/admin/permissions"
            className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            권한 관리
          </Link>
        )}
        <SignOutButton />
      </div>

      <nav aria-label="현재 폴더 위치" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            <Crumb href="/files" label="전체" current={crumbs.length === 0} />
          </li>
          {crumbs.map((name, i) => {
            const path = `/${crumbs.slice(0, i + 1).join("/")}`;
            return (
              <li key={path} className="flex items-center gap-1">
                <span aria-hidden="true">/</span>
                <Crumb href={folderHref(path)} label={name} current={i === crumbs.length - 1} />
              </li>
            );
          })}
        </ol>
      </nav>

      {isEmpty && (
        <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700">
          아직 등록된 파일이 없습니다. <code className="font-mono">npm run files:sync</code>로
          파일을 올려 주세요.
        </p>
      )}

      {listing.folders.length > 0 && (
        <section aria-labelledby="folders-heading" className="mb-10">
          <h2 id="folders-heading" className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            폴더
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {listing.folders.map((folder) => (
              <li key={folder.path}>
                <Link
                  href={folderHref(folder.path)}
                  className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-blue-400 hover:bg-blue-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-500 dark:hover:bg-zinc-800"
                >
                  <span className="text-2xl" aria-hidden="true">
                    📁
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-zinc-900 dark:text-zinc-50">
                      {folder.name}
                    </span>
                    <span className="block text-xs text-zinc-500">파일 {folder.fileCount}개</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {listing.files.length > 0 && (
        <section aria-labelledby="files-heading">
          <h2 id="files-heading" className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            파일 <span className="text-sm font-normal text-zinc-500">{listing.files.length}개</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">이름</th>
                  <th scope="col" className="px-4 py-3 font-medium">종류</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">크기</th>
                  <th scope="col" className="px-4 py-3 font-medium">설명</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {listing.files.map((file) => (
                  <tr key={file.id}>
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={fileHref(file.id)}
                        className="text-zinc-900 hover:text-blue-600 hover:underline dark:text-zinc-50 dark:hover:text-blue-400"
                      >
                        {file.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {file.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatSize(file.size)}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {file.description ?? <span className="text-zinc-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

function Crumb({ href, label, current }: { href: string; label: string; current: boolean }) {
  if (current) {
    return (
      <span aria-current="page" className="font-semibold text-zinc-900 dark:text-zinc-50">
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className="hover:text-blue-600 hover:underline dark:hover:text-blue-400">
      {label}
    </Link>
  );
}

function ListingSkeleton() {
  return (
    <div aria-busy="true" aria-label="목록을 불러오는 중" className="animate-pulse space-y-4">
      <div className="h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="h-48 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
