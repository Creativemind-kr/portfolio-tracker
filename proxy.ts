import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 데이터를 바꾸는 요청은 이 사이트 화면에서 보낸 것만 받음 (다른 사이트에서 몰래 보내는 요청 차단)
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const site = request.headers.get("sec-fetch-site");
    const origin = request.headers.get("origin");
    const sameOrigin = site ? site === "same-origin" : !origin || origin === request.nextUrl.origin;
    if (!sameOrigin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  if (pathname.startsWith("/api/auth/login") || pathname.startsWith("/api/auth/logout") || pathname.startsWith("/api/auth/sso")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isValid = verifySessionToken(token);

  if (isValid) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
