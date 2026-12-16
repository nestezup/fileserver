import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { account, session, user, verification } from "../db/auth-schema.ts";
import { db } from "../db/index.ts";

// 로그인 요청을 받아 줄 주소들. 다른 PC에서 IP로 접속할 때도 로그인되도록 .env에 쉼표로 적는다.
const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    // 공개 가입을 막는다. 계정은 npm run user:create 로만 만든다.
    disableSignUp: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      // 부서는 관리자만 정한다. 사용자가 API로 바꿀 수 없도록 input: false.
      department: { type: "string", required: false, input: false },
      // 역할도 관리자만 정한다. admin이면 모든 폴더를 본다.
      role: { type: "string", required: false, defaultValue: "member", input: false },
    },
  },
  trustedOrigins,
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
