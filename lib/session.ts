import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "ptrack_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type Role = "admin" | "writer";

export interface SessionInfo {
  role: Role;
  name: string | null; // 교육부 대시보드에서 들어온 경우 그 사람 이름
}

interface SessionPayload {
  role?: Role;
  name?: string | null;
  admin?: true; // 예전 형식(관리자만 있던 때)
  exp: number; // epoch ms
}

function base64url(input: Buffer): string {
  return input.toString("base64url");
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Missing env var: SESSION_SECRET");
  return secret;
}

function hmac(secret: string, data: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function createSessionToken(role: Role = "admin", name: string | null = null): string {
  const payload: SessionPayload = { role, name, exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 };
  const data = base64url(Buffer.from(JSON.stringify(payload)));
  return `${data}.${hmac(getSecret(), data)}`;
}

export function readSessionToken(token: string | undefined | null): SessionInfo | null {
  if (!token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  if (!safeEqual(signature, hmac(getSecret(), data))) return null;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString()) as SessionPayload;
    if (!(p.exp > Date.now())) return null;
    const role: Role | null = p.role === "admin" || p.role === "writer" ? p.role : p.admin === true ? "admin" : null;
    return role ? { role, name: p.name ?? null } : null;
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined | null): boolean {
  return readSessionToken(token) !== null;
}

/**
 * 교육부 대시보드(cnedu.vercel.app)가 탭을 열 때 보내는 1회용 입장권 확인.
 * 형식: base64url(JSON{aud:"wbs", sub, name, role, exp}).HMAC(WBS_SSO_SECRET)
 */
export function readSsoToken(token: string | null): (SessionInfo & { sub: string }) | null {
  const secret = process.env.WBS_SSO_SECRET;
  if (!secret || !token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature || !safeEqual(signature, hmac(secret, data))) return null;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString()) as {
      aud?: string;
      sub?: string;
      name?: string;
      role?: string;
      exp?: number;
    };
    if (p.aud !== "wbs" || !p.sub || !p.exp || p.exp < Date.now()) return null;
    if (p.role !== "admin" && p.role !== "writer") return null;
    return { sub: p.sub, name: p.name ?? null, role: p.role };
  } catch {
    return null;
  }
}

// No maxAge/expires: this makes it a browser *session* cookie, cleared when the
// browser fully closes, so re-opening always requires logging in again. The
// token's own `exp` (SESSION_MAX_AGE_SECONDS) is still checked server-side as a backstop.
// 운영에서는 천안점 교육부 대시보드(cnedu.vercel.app) 안의 탭으로도 로그인되도록
// SameSite=None + Partitioned(CHIPS). 다른 사이트에서 데이터를 바꾸는 요청은 proxy.ts가 막음.
const isProd = process.env.NODE_ENV === "production";
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: (isProd ? "none" : "lax") as "none" | "lax",
  path: "/",
  secure: isProd,
  ...(isProd ? { partitioned: true } : {}),
};

export function hashPassword(password: string): string {
  const pepper = process.env.AUTH_PEPPER ?? "";
  return crypto.createHash("sha256").update(password + pepper).digest("hex");
}

export function verifyCredentials(id: string, password: string): boolean {
  const expectedId = process.env.ADMIN_ID;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedId || !expectedHash) return false;
  if (id !== expectedId) return false;

  const actualHash = hashPassword(password);
  const actualBuf = Buffer.from(actualHash);
  const expectedBuf = Buffer.from(expectedHash);
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
