import { io } from "next/cache";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * 페이지에서 로그인한 사용자를 돌려준다. 로그인하지 않았으면 로그인 화면으로 보낸다.
 * proxy의 쿠키 검사는 1차 확인일 뿐이므로 페이지마다 이 함수로 세션을 다시 확인한다.
 * @param returnTo 로그인 뒤 돌아올 주소
 */
export async function requireSession(returnTo: string) {
  // getSession은 내부에서 현재 시각을 읽으므로 요청 시점에 계산하도록 알린다
  await io();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return session;
}

/** 관리자만 통과시킨다. 관리자가 아니면 그런 화면이 없는 것처럼 404로 답한다. */
export async function requireAdmin(returnTo: string) {
  const session = await requireSession(returnTo);
  if (session.user.role !== "admin") notFound();
  return session;
}
