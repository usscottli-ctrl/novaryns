import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/db";
import { localAdminOk } from "@/lib/admin-auth";
import { OPERATOR_EMAIL } from "@/lib/operator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (localAdminOk(req)) {
    const user = await getOrCreateUser(OPERATOR_EMAIL, "Admin");
    return NextResponse.json({ user: { ...user, unmetered: true } });
  }
  return NextResponse.json({ user: null });
}
