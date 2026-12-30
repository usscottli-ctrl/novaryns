import "server-only";
import { getSetting, setSetting, dbEnabled } from "@/lib/db";
import { getOpenAISettings, saveOpenAIBaseUrl, saveOpenAIKey } from "@/lib/settings";

export const SITE_NAME_SETTING = "site_name";

export async function isConfigured(): Promise<boolean> {
  try {
    const s = await getOpenAISettings();
    return !!s.apiKey;
  } catch {
    return true;
  }
}

export async function getSiteName(): Promise<string> {
  if (!dbEnabled) return "";
  try {
    return (await getSetting(SITE_NAME_SETTING))?.trim() || "";
  } catch {
    return "";
  }
}

export type SetupInput = {
  apiKey: string;
  baseUrl?: string;
  siteName?: string;
  adminPassword?: string;
};

export type SetupResult =
  | { ok: true }
  | { ok: false; status: number; error: string };

export async function applySetup(input: SetupInput): Promise<SetupResult> {
  if (!dbEnabled) {
    return { ok: false, status: 503, error: "未配置数据库，无法保存设置" };
  }
  if (await isConfigured()) {
    return { ok: false, status: 403, error: "本实例已完成配置" };
  }

  const apiKey = (input.apiKey ?? "").trim();
  if (!apiKey || apiKey.length < 8) {
    return { ok: false, status: 400, error: "请填写有效的 API Key" };
  }

  await saveOpenAIKey(apiKey);

  const baseUrl = (input.baseUrl ?? "").trim();
  if (baseUrl) {
    await saveOpenAIBaseUrl(baseUrl);
  }

  const siteName = (input.siteName ?? "").trim();
  if (siteName) {
    await setSetting(SITE_NAME_SETTING, siteName.slice(0, 80));
  }

  const adminPassword = (input.adminPassword ?? "").trim();
  if (adminPassword) {
    const { setAdminPassword } = await import("@/lib/admin-auth");
    await setAdminPassword(adminPassword);
  }

  return { ok: true };
}
