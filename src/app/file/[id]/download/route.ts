import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getFileById } from "@/lib/files";
import { getAccess } from "@/lib/permissions";
import { attachmentDisposition, findStoredFile, mimeTypeFor } from "@/lib/storage";

// 로그인한 사람만 서버를 거쳐 파일을 내려받는다. 저장 폴더는 웹에 직접 공개되지 않는다.
export async function GET(request: NextRequest, ctx: RouteContext<"/file/[id]/download">) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return new Response("로그인이 필요합니다.", {
      status: 401,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const { id } = await ctx.params;
  // 볼 수 없는 폴더의 파일은 없는 것처럼 404로 답한다
  const file = await getFileById(id, await getAccess(session.user));
  const stored = file && (await findStoredFile(file));
  if (!file || !stored) {
    return new Response("파일을 찾을 수 없습니다.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const stream = Readable.toWeb(createReadStream(stored.path)) as ReadableStream<Uint8Array>;
  return new Response(stream, {
    headers: {
      "Content-Type": mimeTypeFor(file.type),
      "Content-Length": String(stored.size),
      "Content-Disposition": attachmentDisposition(file.name),
      // 로그인한 사람의 파일이므로 브라우저·중간 서버에 남기지 않는다
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
