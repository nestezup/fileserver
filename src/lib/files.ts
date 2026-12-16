import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { files, type FileRecord } from "@/db/schema";

export type SubFolder = {
  name: string;
  path: string;
  /** 이 폴더와 그 하위 폴더에 들어 있는 파일 수 */
  fileCount: number;
};

export type FolderListing = {
  path: string;
  folders: SubFolder[];
  files: FileRecord[];
};

/** Next는 경로 조각을 퍼센트 인코딩된 채로 넘기므로 한 번 디코딩한다. 잘못된 인코딩이면 그대로 둔다. */
function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** URL 경로 조각(["영업", "캠퍼스"])을 DB 폴더 경로("/영업/캠퍼스")로 바꾼다. */
export function toFolderPath(segments: string[] = []): string {
  const clean = segments.map((s) => decodeSegment(s).normalize("NFC")).filter(Boolean);
  return clean.length ? `/${clean.join("/")}` : "/";
}

/** DB 폴더 경로("/영업/캠퍼스")를 /files 아래 주소로 바꾼다. */
export function folderHref(path: string): string {
  const segments = path.split("/").filter(Boolean);
  return ["/files", ...segments.map(encodeURIComponent)].join("/");
}

/**
 * 폴더 하나의 내용(바로 아래 하위 폴더와 파일)을 돌려준다.
 * 폴더가 없으면 null.
 */
export async function getFolderListing(path: string): Promise<FolderListing | null> {
  const [folderCounts, folderFiles] = await Promise.all([
    db
      .select({ folder: files.folder, n: count() })
      .from(files)
      .groupBy(files.folder),
    db.select().from(files).where(eq(files.folder, path)).orderBy(asc(files.name)),
  ]);

  // 폴더 경로 목록에서 현재 폴더의 바로 아래 하위 폴더를 뽑아 파일 수를 합친다
  const prefix = path === "/" ? "/" : `${path}/`;
  const children = new Map<string, number>();
  for (const { folder, n } of folderCounts) {
    if (!folder.startsWith(prefix) || folder === path) continue;
    const childName = folder.slice(prefix.length).split("/")[0];
    children.set(childName, (children.get(childName) ?? 0) + n);
  }

  const folders = [...children]
    .map(([name, fileCount]) => ({ name, path: `${prefix}${name}`, fileCount }))
    .sort((a, b) => a.name.localeCompare(b.name, "ko"));

  if (path !== "/" && folders.length === 0 && folderFiles.length === 0) return null;

  return { path, folders, files: folderFiles };
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unit]}`;
}
