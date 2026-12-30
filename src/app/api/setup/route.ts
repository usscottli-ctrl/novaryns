import { NextResponse } from "next/server";
import { applySetup } from "@/lib/setup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: {
    apiKey?: string;
    baseUrl?: string;
    siteName?: string;
    adminPassword?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }

  try {
    const result = await applySetup({
      apiKey: typeof body.apiKey === "string" ? body.apiKey : "",
      baseUrl: typeof body.baseUrl === "string" ? body.baseUrl : "",
      siteName: typeof body.siteName === "string" ? body.siteName : "",
      adminPassword: typeof body.adminPassword === "string" ? body.adminPassword : "",
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "保存失败，请稍后重试" }, { status: 500 });
  }
}
