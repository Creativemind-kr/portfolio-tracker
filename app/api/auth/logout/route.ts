import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  // 같은 속성(Partitioned 등)으로 지워야 대시보드 탭 안의 로그인도 지워짐
  response.cookies.set(SESSION_COOKIE_NAME, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return response;
}
