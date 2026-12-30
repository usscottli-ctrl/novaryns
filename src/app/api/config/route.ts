import { NextResponse } from "next/server";
import { dbEnabled } from "@/lib/db";
import { storageEnabled } from "@/lib/storage";
import { authMode } from "@/lib/auth-mode";
import { fluxConfigured } from "@/lib/flux-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    db: dbEnabled,
    storage: storageEnabled,
    authMode,
    multiUser: false,
    emailCode: false,
    openai: (process.env.OPENAI_API_KEY ?? "").length > 0,
    cloudAdmin: false,
    artworkKeepDays: Number(process.env.ARTWORK_KEEP_DAYS || 180),
    inviteEnabled: false,
    customImageModels: await (await import("@/lib/settings")).getCustomImageModels(),
    videoEnabled: false,
    fluxEnabled: fluxConfigured(),
    geminiEnabled:
      (process.env.GEMINI_API_KEY ?? "").length > 0 ||
      ((process.env.GEMINI_PROXY_URL ?? "").length > 0 &&
        (process.env.INTERNAL_API_SECRET ?? "").length > 0),
    cloudTenant: false,
  });
}
