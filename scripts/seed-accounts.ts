// 연습용 기본 계정 네 개를 만든다. 이미 있으면 이름·부서·비밀번호를 맞춘다 (여러 번 실행해도 된다).
// 사용법: npm run users:seed -- <비밀번호>
import { auth } from "../src/lib/auth.ts";

// role: admin은 모든 폴더를 보고, member는 부서 권한(scripts/seed-permissions.ts)만 본다
const accounts = [
  { email: "admin@example.com", name: "대표", department: "경영", role: "admin" },
  { email: "exec@example.com", name: "임원", department: "경영", role: "member" },
  { email: "sales@example.com", name: "영업", department: "영업", role: "member" },
  { email: "ops@example.com", name: "운영", department: "운영", role: "member" },
];

const password = process.argv[2];
if (!password) {
  console.error("사용법: npm run users:seed -- <비밀번호>");
  process.exit(1);
}

const ctx = await auth.$context;
if (password.length < ctx.password.config.minPasswordLength) {
  console.error(`비밀번호는 ${ctx.password.config.minPasswordLength}자 이상이어야 합니다.`);
  process.exit(1);
}

for (const { email, name, department, role } of accounts) {
  const hash = await ctx.password.hash(password);
  const found = await ctx.internalAdapter.findUserByEmail(email, { includeAccounts: true });

  if (!found) {
    const user = await ctx.internalAdapter.createUser(
      { email, name, department, role, emailVerified: true },
      { method: "admin" },
    );
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: hash,
    });
    console.log(`만듦   ${email}  ${name} (${department}, ${role})`);
    continue;
  }

  await ctx.internalAdapter.updateUser(found.user.id, { name, department, role });
  const hasPassword = found.accounts.some((a) => a.providerId === "credential");
  if (hasPassword) {
    await ctx.internalAdapter.updatePassword(found.user.id, hash);
  } else {
    await ctx.internalAdapter.linkAccount({
      userId: found.user.id,
      providerId: "credential",
      accountId: found.user.id,
      password: hash,
    });
  }
  console.log(`갱신   ${email}  ${name} (${department}, ${role})`);
}
