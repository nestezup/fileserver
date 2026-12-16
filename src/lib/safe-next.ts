/** 로그인 뒤 돌아갈 곳. 다른 사이트로 보내지 않도록 이 사이트 안의 경로만 허용한다. */
export function safeNext(next: string | null | undefined): string {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  return "/files";
}
