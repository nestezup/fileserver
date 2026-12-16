import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// 로그인 쿠키가 없으면 /files 대신 로그인 화면으로 보낸다.
// 쿠키가 진짜인지는 페이지에서 다시 확인하므로 여기서는 빠른 1차 검사만 한다.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/files", "/files/:path*", "/file/:path*", "/admin/:path*"],
};
