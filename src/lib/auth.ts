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
  trustedOrigins,
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
