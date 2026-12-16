import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
// 확장자를 붙여야 scripts/에서 Node로 바로 실행할 때도 불러올 수 있다
import * as authSchema from "./auth-schema.ts";
import * as fileSchema from "./schema.ts";

const client = createClient({
  url: process.env.DATABASE_URL ?? "file:local.db",
});

export const db = drizzle(client, { schema: { ...fileSchema, ...authSchema } });
