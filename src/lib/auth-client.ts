import { createAuthClient } from "better-auth/react";

// baseURL을 비워 두면 지금 접속한 주소(localhost든 IP든)로 요청한다
export const authClient = createAuthClient();
