// 로그인 계정을 만든다 (공개 가입은 막혀 있다).
// 사용법: npm run user:create -- <이메일> <이름> [비밀번호]
// 비밀번호를 빼면 임의로 만들어 화면에 한 번 보여 준다.
import { randomBytes } from "node:crypto";
import { auth } from "../src/lib/auth.ts";

const [email, name, givenPassword] = process.argv.slice(2);
if (!email || !name) {
  console.error("사용법: npm run user:create -- <이메일> <이름> [비밀번호]");
  process.exit(1);
}

const password = givenPassword ?? randomBytes(12).toString("base64url");
const ctx = await auth.$context;

if (password.length < ctx.password.config.minPasswordLength) {
  console.error(`비밀번호는 ${ctx.password.config.minPasswordLength}자 이상이어야 합니다.`);
  process.exit(1);
}

const normalizedEmail = email.trim().toLowerCase();
if (await ctx.internalAdapter.findUserByEmail(normalizedEmail)) {
  console.error(`이미 있는 계정입니다: ${normalizedEmail}`);
  process.exit(1);
}

const user = await ctx.internalAdapter.createUser(
  { email: normalizedEmail, name, emailVerified: true },
  // 관리자가 직접 만든 계정임을 알린다
  { method: "admin" },
);
await ctx.internalAdapter.linkAccount({
  userId: user.id,
  providerId: "credential",
  accountId: user.id,
  password: await ctx.password.hash(password),
});

console.log(`계정을 만들었습니다: ${normalizedEmail} (${name})`);
if (!givenPassword) console.log(`비밀번호: ${password}`);
