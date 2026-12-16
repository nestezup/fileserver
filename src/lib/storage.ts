// 디스크에 있는 실제 파일을 찾는다. 파일은 data/shared(또는 FILES_ROOT) 아래에만 있다.
import { stat } from "node:fs/promises";
import path from "node:path";
import type { FileRecord } from "@/db/schema";

export const FILES_ROOT = path.resolve(process.env.FILES_ROOT ?? "data/shared");

/**
 * DB의 파일 정보로 디스크 경로를 만든다.
 * 폴더나 이름에 ".." 같은 값이 들어 있어 보관 폴더 밖을 가리키면 null을 돌려준다.
 */
export function resolveFilePath(file: Pick<FileRecord, "folder" | "name">): string | null {
  const fullPath = path.resolve(FILES_ROOT, `.${file.folder}`, file.name);
  const relative = path.relative(FILES_ROOT, fullPath);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return fullPath;
}

/** 디스크에 실제로 있는 일반 파일이면 경로와 크기를, 없으면 null을 돌려준다. */
export async function findStoredFile(
  file: Pick<FileRecord, "folder" | "name">,
): Promise<{ path: string; size: number } | null> {
  const fullPath = resolveFilePath(file);
  if (!fullPath) return null;
  try {
    const info = await stat(fullPath);
    return info.isFile() ? { path: fullPath, size: info.size } : null;
  } catch {
    return null;
  }
}

const MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  txt: "text/plain; charset=utf-8",
  md: "text/markdown; charset=utf-8",
  csv: "text/csv; charset=utf-8",
  json: "application/json",
  zip: "application/zip",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  hwp: "application/x-hwp",
};

export function mimeTypeFor(type: string): string {
  return MIME_TYPES[type.toLowerCase()] ?? "application/octet-stream";
}

/**
 * 내려받기용 Content-Disposition 값 (RFC 6266 / RFC 5987).
 * 최신 브라우저는 filename*의 UTF-8 이름을 쓰고, 오래된 브라우저는 영문 대체 이름을 쓴다.
 */
export function attachmentDisposition(fileName: string): string {
  const asciiFallback =
    fileName
      .normalize("NFC")
      .replace(/[^\x20-\x7e]/g, "_")
      .replace(/["\\]/g, "_") || "download";
  const encoded = encodeURIComponent(fileName.normalize("NFC")).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
