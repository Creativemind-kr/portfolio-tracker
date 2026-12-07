import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, readSessionToken, type SessionInfo } from "@/lib/session";

// Server Components / Route Handlers: verify the session independently of proxy.ts,
// per Next.js guidance to not rely on Proxy alone for auth checks.
export async function getSession(): Promise<SessionInfo | null> {
  const store = await cookies();
  return readSessionToken(store.get(SESSION_COOKIE_NAME)?.value);
}

/** 로그인한 사람이면 누구나 (작성자·관리자): 보기·추가·수정 */
export async function requireWriter(): Promise<NextResponse | null> {
  if (await getSession()) return null;
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

/** 관리자만: 삭제, 강사 이름 변경 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (s.role !== "admin") return NextResponse.json({ error: "관리자만 할 수 있습니다." }, { status: 403 });
  return null;
}
