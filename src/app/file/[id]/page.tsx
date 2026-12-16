import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fileHref, folderHref, formatSize, getFileById } from "@/lib/files";
import { getAccess } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { findStoredFile } from "@/lib/storage";

export const metadata = { title: "파일 정보 | 한빛 파일 서버" };

export default function FileDetailPage({ params }: PageProps<"/file/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <Suspense fallback={<DetailSkeleton />}>
        <FileDetail params={params} />
      </Suspense>
    </main>
  );
}

async function FileDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession(`/file/${encodeURIComponent(id)}`);

  // 볼 수 없는 폴더의 파일은 없는 것처럼 다룬다
  const file = await getFileById(id, await getAccess(session.user));
  if (!file) notFound();
  const stored = await findStoredFile(file);

  const crumbs = file.folder.split("/").filter(Boolean);

  return (
    <>
      <nav aria-label="파일 위치" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            <Link href="/files" className="hover:text-blue-600 hover:underline dark:hover:text-blue-400">
              전체
            </Link>
          </li>
          {crumbs.map((name, i) => {
            const path = `/${crumbs.slice(0, i + 1).join("/")}`;
            return (
              <li key={path} className="flex items-center gap-1">
                <span aria-hidden="true">/</span>
                <Link
                  href={folderHref(path)}
                  className="hover:text-blue-600 hover:underline dark:hover:text-blue-400"
                >
                  {name}
                </Link>
              </li>
            );
          })}
          <li className="flex items-center gap-1">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="font-semibold text-zinc-900 dark:text-zinc-50">
              {file.name}
            </span>
          </li>
        </ol>
      </nav>

      <article className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {file.type}
            </span>
            <h1 className="mt-3 break-all text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {file.name}
            </h1>
          </div>
          {stored ? (
            // 일반 링크로 둔다: 서버가 attachment로 보내므로 페이지를 떠나지 않고 저장된다
            <a
              href={`${fileHref(file.id)}/download`}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-blue-600 px-6 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span aria-hidden="true">⬇</span> 다운로드
            </a>
          ) : (
            <span className="inline-flex h-11 shrink-0 items-center rounded-full bg-zinc-200 px-6 font-semibold text-zinc-500 dark:bg-zinc-800">
              다운로드할 수 없음
            </span>
          )}
        </div>

        {!stored && (
          <p role="alert" className="mt-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            서버 저장 폴더에서 이 파일을 찾을 수 없습니다. 파일이 옮겨졌거나 지워졌을 수 있습니다.
          </p>
        )}

        <dl className="mt-8 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[8rem_1fr]">
          <dt className="font-medium text-zinc-500">크기</dt>
          <dd className="text-zinc-900 dark:text-zinc-50">
            {formatSize(file.size)}{" "}
            <span className="text-zinc-500">({file.size.toLocaleString("ko-KR")} 바이트)</span>
          </dd>
          <dt className="font-medium text-zinc-500">폴더</dt>
          <dd>
            <Link
              href={folderHref(file.folder)}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              {file.folder}
            </Link>
          </dd>
          <dt className="font-medium text-zinc-500">설명</dt>
          <dd className="whitespace-pre-line text-zinc-900 dark:text-zinc-50">
            {file.description ?? <span className="text-zinc-400">설명이 없습니다.</span>}
          </dd>
        </dl>
      </article>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="파일 정보를 불러오는 중" className="animate-pulse space-y-6">
      <div className="h-4 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-64 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
