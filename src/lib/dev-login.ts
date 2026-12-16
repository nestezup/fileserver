// 개발할 때만 쓰는 "계정 골라서 로그인" 기능.
// 계정과 비밀번호는 .env의 DEV_LOGIN_ACCOUNTS에만 두고 브라우저로는 보내지 않는다.
// 형식: DEV_LOGIN_ACCOUNTS=이메일:비밀번호,이메일:비밀번호
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/auth-schema";

function devAccounts(): Map<string, string> {
  const accounts = new Map<string, string>();
  for (const entry of (process.env.DEV_LOGIN_ACCOUNTS ?? "").split(",")) {
    const at = entry.indexOf(":");
    if (at <= 0) continue;
    accounts.set(entry.slice(0, at).trim().toLowerCase(), entry.slice(at + 1).trim());
  }
  return accounts;
}

/** 개발 서버이고 테스트 계정이 설정돼 있을 때만 켜진다. 운영 빌드에서는 항상 꺼진다. */
export function isDevLoginEnabled(): boolean {
  return process.env.NODE_ENV === "development" && devAccounts().size > 0;
}

export function getDevPassword(email: string): string | undefined {
  if (!isDevLoginEnabled()) return undefined;
  return devAccounts().get(email.toLowerCase());
}

/** 선택 화면에 보여 줄 계정 (DB에 실제로 있는 것만). 비밀번호는 담지 않는다. */
export async function listDevAccounts(): Promise<
  { email: string; name: string; department: string | null }[]
> {
  if (!isDevLoginEnabled()) return [];
  const emails = [...devAccounts().keys()];
  const rows = await db
    .select({ email: user.email, name: user.name, department: user.department })
    .from(user)
    .where(inArray(user.email, emails));
  return rows.sort((a, b) => emails.indexOf(a.email) - emails.indexOf(b.email));
}
