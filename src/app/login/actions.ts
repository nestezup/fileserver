"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDevPassword } from "@/lib/dev-login";
import { safeNext } from "@/lib/safe-next";

/** 개발용: 고른 테스트 계정으로 로그인한다. 비밀번호는 서버에서 .env로 찾는다. */
export async function devSignIn(email: string, next: string): Promise<{ error: string }> {
  const password = getDevPassword(email);
  if (!password) return { error: "이 계정으로는 바로 로그인할 수 없습니다." };

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch {
    return { error: "로그인하지 못했습니다. .env의 테스트 계정 비밀번호를 확인해 주세요." };
  }
  redirect(safeNext(next));
}
