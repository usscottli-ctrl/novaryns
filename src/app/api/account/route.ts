import { NextResponse } from "next/server";
import {
  dbEnabled,
  getOrCreateUser,
  getUser,
  listArtworks,
  recordLoginIp,
} from "@/lib/db";
import { clientIp } from "@/lib/ip";
import { resolveUserEmail } from "@/lib/admin-auth";

export const runtime = "nodejs";

async function canSeePrivate(request: Request, email: string): Promise<boolean> {
  const tokenEmail = await resolveUserEmail(request);
  if (!tokenEmail) return false;
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  return tokenEmail === email.toLowerCase() || (!!adminEmail && tokenEmail === adminEmail);
}

export async function GET(request: Request) {
  if (!dbEnabled) return NextResponse.json({ persisted: false });
  const email = new URL(request.url).searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "缺少 email 参数" }, { status: 400 });
  }
  try {
    const allowed = await canSeePrivate(request, email);
    let user = await getUser(email);
    if (allowed && !user) {
      user = await getOrCreateUser(email, "").catch(() => null);
    }
    const artworks = allowed ? await listArtworks(email) : [];
    return NextResponse.json({ persisted: true, user, artworks });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "数据库读取失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!dbEnabled) return NextResponse.json({ persisted: false });
  let body: { email?: string; name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }
  const email = (body.email ?? "").trim();
  if (!email) {
    return NextResponse.json({ error: "缺少 email" }, { status: 400 });
  }
  try {
    const user = await getOrCreateUser(email, body.name ?? "");
    await recordLoginIp(email, clientIp(request));
    return NextResponse.json({ persisted: true, user: { ...user, unmetered: true } });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "数据库写入失败" },
      { status: 500 }
    );
  }
}
