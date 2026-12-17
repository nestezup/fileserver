import Link from "next/link";
import { Suspense } from "react";
import { listDevAccounts } from "@/lib/dev-login";
import { DevAccountPicker } from "./dev-account-picker";
import { LoginForm } from "./login-form";

export const metadata = { title: "로그인 | 한빛 파일 서버" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      {/* 시안 A: 서류 한 장 — 위쪽 잉크 띠와 종이 그림자 */}
      <div className="w-full max-w-md border border-zinc-300 border-t-4 border-t-blue-600 bg-white p-8 shadow-[0_1px_0_var(--color-zinc-200),0_12px_32px_-12px_rgb(68_61_52/0.25)] sm:p-10">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          ← 한빛 파일 서버
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          로그인
        </h1>
        <Suspense>
          <LoginOptions />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginOptions() {
  const accounts = await listDevAccounts();

  // 운영 환경: 이메일·비밀번호 입력만 보여 준다
  if (accounts.length === 0) {
    return (
      <>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          관리자가 만들어 준 계정으로 로그인하세요.
        </p>
        <LoginForm />
      </>
    );
  }

  // 개발 환경: 계정을 골라 바로 로그인하고, 직접 입력은 접어 둔다
  return (
    <>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        테스트할 계정을 고르면 바로 로그인됩니다.
      </p>
      <DevAccountPicker accounts={accounts} />
      <details className="mt-8 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <summary className="cursor-pointer text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
          이메일과 비밀번호로 직접 로그인
        </summary>
        <LoginForm />
      </details>
    </>
  );
}
