import "server-only";
import { timingSafeEqual, createHmac } from "crypto";
import { getSetting, setSetting } from "@/lib/db";
import { isAdminToken, emailFromToken, bearer } from "@/lib/supabase-admin";
import { OPERATOR_EMAIL } from "@/lib/operator";
import { hashPassword, verifyPassword } from "@/lib/pw";

export { hashPassword, verifyPassword };

// Local single-user admin session auth (scrypt password hash in DB + HMAC cookie).
export const ADMIN_PW_HASH_SETTING = "admin_password_hash";
export const ADMIN_COOKIE = "nv_admin";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  return process.env.SETTINGS_SECRET || "novaryns-insecure-default";
}

export async function setAdminPassword(pw: string): Promise<void> {
  await setSetting(ADMIN_PW_HASH_SETTING, hashPassword(pw));
}

export async function hasAdminPassword(): Promise<boolean> {
  try {
    return !!(await getSetting(ADMIN_PW_HASH_SETTING))?.trim();
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(pw: string): Promise<boolean> {
  if (!pw) return false;
  try {
    const stored = (await getSetting(ADMIN_PW_HASH_SETTING))?.trim();
    if (!stored) return false;
    return verifyPassword(pw, stored);
  } catch {
    return false;
  }
}

export function signSession(now: number): string {
  const exp = now + SESSION_TTL_MS;
  const mac = createHmac("sha256", secret()).update(`admin:${exp}`).digest("hex");
  return `${exp}.${mac}`;
}

export function verifySessionToken(value: string, now: number): boolean {
  try {
    const dot = value.lastIndexOf(".");
    if (dot < 0) return false;
    const exp = Number(value.slice(0, dot));
    const mac = value.slice(dot + 1);
    if (!Number.isFinite(exp) || exp < now) return false;
    const expected = createHmac("sha256", secret())
      .update(`admin:${exp}`)
      .digest("hex");
    const a = Buffer.from(mac, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function readCookie(request: Request, name: string): string | null {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(/; */)) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1));
    }
  }
  return null;
}

export function localAdminOk(request: Request): boolean {
  const tok = readCookie(request, ADMIN_COOKIE);
  if (!tok) return false;
  return verifySessionToken(tok, Date.now());
}

export async function requireAdmin(request: Request): Promise<boolean> {
  if (localAdminOk(request)) return true;
  return isAdminToken(bearer(request));
}

export async function resolveUserEmail(request: Request): Promise<string | null> {
  const tokenEmail = await emailFromToken(bearer(request));
  if (tokenEmail) return tokenEmail;
  if (localAdminOk(request)) return OPERATOR_EMAIL;
  return null;
}
