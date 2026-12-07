import { NextResponse } from "next/server";
import { createSessionToken, readSsoToken, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/lib/session";

// 교육부 대시보드 탭에서 열 때: 대시보드가 준 입장권으로 바로 로그인 (작성자 또는 관리자)
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sso = readSsoToken(url.searchParams.get("t"));
  if (!sso) return NextResponse.redirect(new URL("/login", url));
  const response = NextResponse.redirect(new URL("/dashboard", url));
  response.cookies.set(SESSION_COOKIE_NAME, createSessionToken(sso.role, sso.name), SESSION_COOKIE_OPTIONS);
  return response;
}
