"use client";

import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { devSignIn } from "./actions";

type Account = { email: string; name: string; department: string | null };

export function DevAccountPicker({ accounts }: { accounts: Account[] }) {
  const next = useSearchParams().get("next") ?? "/files";
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function choose(email: string) {
    setPendingEmail(email);
    setError(null);
    startTransition(async () => {
      // 성공하면 서버가 /files로 보내므로 돌아오는 값은 실패했을 때뿐이다
      const result = await devSignIn(email, next);
      setError(result.error);
      setPendingEmail(null);
    });
  }

  return (
    <section aria-labelledby="dev-accounts-heading" className="mt-8">
      <h2 id="dev-accounts-heading" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        테스트 계정 선택
      </h2>
      <ul className="mt-3 space-y-2">
        {accounts.map((account) => (
          <li key={account.email}>
            <button
              type="button"
              onClick={() => choose(account.email)}
              disabled={pendingEmail !== null}
              className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left transition-colors hover:border-blue-400 hover:bg-blue-50 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-500 dark:hover:bg-zinc-800"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
              >
                {account.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-50">
                  {account.name}
                  {account.department && (
                    <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {account.department}
                    </span>
                  )}
                </span>
                <span className="block truncate text-sm text-zinc-500">{account.email}</span>
              </span>
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                {pendingEmail === account.email ? "로그인 중…" : "로그인 →"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs text-zinc-500">개발 서버에서만 보이는 화면입니다.</p>
    </section>
  );
}
