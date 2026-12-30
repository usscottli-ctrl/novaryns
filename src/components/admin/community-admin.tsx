"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu,
  FileCode2,
  FolderOpen,
  ShieldCheck,
  Loader2,
  RefreshCw,
  LogOut,
  Check,
} from "lucide-react";
import { UltraShell } from "@/components/ultra/ultra-shell";
import { AdminPrompts } from "@/components/admin/admin-prompts";
import { AdminStorage } from "@/components/admin/admin-storage";
import { AdminArtworks } from "@/components/admin/admin-artworks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useI18n } from "@/lib/i18n/locale-context";

type AdminTab = "api" | "prompts" | "storage" | "security";

type AdminView = {
  model?: string;
  cutoutModel?: string;
  keyMasked?: string;
  hasKey?: boolean;
  source?: string;
  openaiBaseUrlMasked?: string;
  openaiBaseUrlSet?: boolean;
  cutoutReplicateReady?: boolean;
  cutoutReplicateModel?: string;
  cutoutReplicateTokenMasked?: string;
  chatLlmReady?: boolean;
  chatLlmKeyMasked?: string;
  chatLlmModel?: string;
  chatLlmBaseUrl?: string;
  customImageModels?: string;
  brandName?: string;
};

type UpdateInfo = {
  currentLabel?: string;
  latestLabel?: string;
  updateAvailable?: boolean;
  reachable?: boolean;
  updateCmd?: string;
};

const INPUT_CLS =
  "h-[42px] rounded-xl border-white/[0.1] bg-[#0F1218] px-3.5 text-[13.5px] text-[#ECEEF2] placeholder:text-[#686E7D] focus-visible:border-[color:var(--acc)]";

async function encryptRsa(plain: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  try {
    const r = await fetch("/api/admin/pubkey", { cache: "no-store" });
    if (!r.ok) return null;
    const { publicKeyPem } = (await r.json()) as { publicKeyPem?: string };
    if (!publicKeyPem) return null;
    const b64 = publicKeyPem
      .replace(/-----BEGIN PUBLIC KEY-----/g, "")
      .replace(/-----END PUBLIC KEY-----/g, "")
      .replace(/\s+/g, "");
    const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const key = await window.crypto.subtle.importKey(
      "spki",
      der.buffer,
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"]
    );
    const enc = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      key,
      new TextEncoder().encode(plain)
    );
    const bytes = new Uint8Array(enc);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  } catch {
    return null;
  }
}

export function CommunityAdmin({ token }: { token?: string | null }) {
  const router = useRouter();
  const { locale } = useI18n();
  const { toast } = useToast();
  const en = locale === "en";

  const [tab, setTab] = useState<AdminTab>("api");
  const [view, setView] = useState<AdminView | null>(null);
  const [busy, setBusy] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [customModels, setCustomModels] = useState("");
  const [chatModel, setChatModel] = useState("");
  const [chatBaseUrl, setChatBaseUrl] = useState("");
  const [chatKey, setChatKey] = useState("");
  const [repToken, setRepToken] = useState("");
  const [repModel, setRepModel] = useState("");
  const [cutoutModel, setCutoutModel] = useState("");
  const [brandName, setBrandName] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const authHeaders = useCallback((): Record<string, string> => {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [token]);

  const loadView = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/settings", {
        headers: authHeaders(),
        cache: "no-store",
      });
      if (!r.ok) return;
      const d = (await r.json()) as AdminView;
      setView(d);
      setModel(d.model || "");
      setCustomModels(d.customImageModels || "");
      setChatModel(d.chatLlmModel || "");
      setChatBaseUrl(d.chatLlmBaseUrl || "");
      setRepModel(d.cutoutReplicateModel || "");
      setCutoutModel(d.cutoutModel || "");
      setBrandName(d.brandName || "");
    } catch {
      /* ignore */
    }
  }, [authHeaders]);

  useEffect(() => {
    void loadView();
  }, [loadView]);

  const savePayload = async (payload: Record<string, unknown>, okMsg: string, onDone?: () => void) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/settings", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const d = (await r.json().catch(() => null)) as (AdminView & { error?: string }) | null;
      if (!r.ok) {
        toast(d?.error || (en ? "Save failed" : "保存失败"), "error");
        return;
      }
      if (d) setView(d);
      onDone?.();
      toast(okMsg, "success");
    } catch {
      toast(en ? "Network error" : "网络错误", "error");
    } finally {
      setBusy(false);
    }
  };

  const saveSecret = async (
    val: string,
    encField: string,
    plainField: string,
    okMsg: string,
    clearFn: () => void
  ) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    const enc = await encryptRsa(trimmed);
    const payload = enc ? { [encField]: enc } : { [plainField]: trimmed };
    await savePayload(payload, okMsg, clearFn);
  };

  const checkUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const r = await fetch("/api/admin/update-check", { headers: authHeaders(), cache: "no-store" });
      if (r.ok) setUpdateInfo((await r.json()) as UpdateInfo);
    } finally {
      setCheckingUpdate(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  const tabs: { key: AdminTab; zh: string; en: string; icon: React.ReactNode }[] = [
    { key: "api", zh: "接口与模型", en: "API & Models", icon: <Cpu className="h-4 w-4" /> },
    { key: "prompts", zh: "提示词配置", en: "Prompts", icon: <FileCode2 className="h-4 w-4" /> },
    { key: "storage", zh: "作品与存储", en: "Assets & Storage", icon: <FolderOpen className="h-4 w-4" /> },
    { key: "security", zh: "安全与版本", en: "Security & Version", icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <UltraShell pageTitle={en ? "Admin Settings" : "管理后台"}>
      <div className="mx-auto max-w-[1100px] pb-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const on = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[13.5px] font-medium transition ${
                    on
                      ? "border-[rgba(var(--a1),0.4)] bg-white/[0.08] text-white"
                      : "border-white/[0.08] bg-[#14161D] text-[#9EA6B5] hover:text-white"
                  }`}
                >
                  {t.icon}
                  {en ? t.en : t.zh}
                </button>
              );
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void logout()}
            className="border-white/[0.12] bg-white/[0.03] text-[#C9CDD5] hover:bg-white/[0.09] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {en ? "Sign Out" : "退出后台"}
          </Button>
        </div>

        {tab === "api" && (
          <div className="space-y-5">
            {/* OpenAI / Compatible Image API */}
            <div className="space-y-4 rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[16px] font-semibold text-white">
                    {en ? "Primary Image Engine (OpenAI Compatible)" : "主生图接口（OpenAI / 兼容接口）"}
                  </h3>
                  <p className="mt-1 text-xs text-[#8B919D]">
                    {en
                      ? "Keys are encrypted with AES-256-GCM at rest. Bring your own official or compatible provider."
                      : "敏感密钥经 AES-256-GCM 加密落库，仅回显掩码；可填官方或任意 OpenAI 兼容服务商。"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    view?.hasKey
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {view?.hasKey ? (en ? `Active · ${view.source || "db"}` : `已就绪 · ${view.source || "db"}`) : en ? "Unset" : "未配置"}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#C9CDD5]">
                    API Key {view?.keyMasked ? `(${view.keyMasked})` : ""}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="password"
                      autoComplete="new-password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-..."
                      className={INPUT_CLS}
                    />
                    <Button
                      variant="gradient"
                      size="sm"
                      disabled={busy || apiKey.trim().length < 8}
                      onClick={() =>
                        void saveSecret(apiKey, "encryptedKey", "keyPlain", en ? "API Key saved" : "API Key 已加密保存", () => setApiKey(""))
                      }
                      className="h-[42px] shrink-0 px-4 disabled:text-white/55"
                    >
                      {en ? "Save" : "保存"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#C9CDD5]">
                    Base URL {view?.openaiBaseUrlSet ? `(${view.openaiBaseUrlMasked})` : en ? "(Default official)" : "（留空默认官方）"}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      autoComplete="off"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      placeholder="https://api.openai.com/v1"
                      className={INPUT_CLS}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy || !baseUrl.trim()}
                      onClick={() =>
                        void saveSecret(baseUrl, "encryptedBaseUrl", "baseUrlPlain", en ? "Base URL saved" : "接口地址已加密保存", () => setBaseUrl(""))
                      }
                      className="h-[42px] shrink-0 border-white/[0.12] bg-white/[0.04] text-white"
                    >
                      {en ? "Save" : "保存"}
                    </Button>
                    {view?.openaiBaseUrlSet && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void savePayload({ baseUrlClear: true }, en ? "Reset to official endpoint" : "已清除，恢复默认直连")}
                        className="h-[42px] shrink-0 border-white/[0.12] bg-white/[0.04] text-[#9EA6B5]"
                      >
                        {en ? "Clear" : "清除"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#C9CDD5]">
                    {en ? "Default Image Model ID" : "默认生图模型 ID"}
                  </label>
                  <Input
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="gpt-image-1"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#C9CDD5]">
                    {en ? "Custom Model List (Label=ModelID per line)" : "可选模型清单（每行：显示名=模型ID）"}
                  </label>
                  <textarea
                    rows={2}
                    value={customModels}
                    onChange={(e) => setCustomModels(e.target.value)}
                    placeholder={"Image2=gpt-image-1"}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0F1218] px-3.5 py-2 text-[13px] text-[#ECEEF2] placeholder:text-[#686E7D] focus:border-[color:var(--acc)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  variant="gradient"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    void savePayload(
                      { model: model.trim(), customImageModels: customModels },
                      en ? "Model settings saved" : "模型设置已保存"
                    )
                  }
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {en ? "Save Model Config" : "保存模型配置"}
                </Button>
              </div>
            </div>

            {/* Chat / Vision LLM & Cutout */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
                <h3 className="text-[15px] font-semibold text-white">
                  {en ? "Vision / Copywriting LLM" : "识图 / 文案模型（可选）"}
                </h3>
                <p className="text-xs text-[#8B919D]">
                  {en
                    ? "Used for suite planning, prompt assist, title generation, and IP screening."
                    : "用于套图规划、AI 帮写、标题生成与侵权检测。"}
                </p>
                <Input
                  value={chatModel}
                  onChange={(e) => setChatModel(e.target.value)}
                  placeholder="gpt-4o-mini"
                  className={INPUT_CLS}
                />
                <Input
                  value={chatBaseUrl}
                  onChange={(e) => setChatBaseUrl(e.target.value)}
                  placeholder={en ? "Base URL (optional)" : "接口地址（选填）"}
                  className={INPUT_CLS}
                />
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={chatKey}
                  onChange={(e) => setChatKey(e.target.value)}
                  placeholder={view?.chatLlmKeyMasked ? `${view.chatLlmKeyMasked} (leave blank to keep)` : "API Key"}
                  className={INPUT_CLS}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  className="border-white/[0.12] bg-white/[0.04] text-white"
                  onClick={async () => {
                    const p: Record<string, unknown> = {
                      chatLlmModel: chatModel.trim(),
                      chatLlmBaseUrl: chatBaseUrl.trim(),
                    };
                    if (chatKey.trim().length >= 8) {
                      const enc = await encryptRsa(chatKey.trim());
                      if (enc) p.encryptedChatLlmKey = enc;
                      else p.chatLlmKeyPlain = chatKey.trim();
                    }
                    await savePayload(p, en ? "LLM config saved" : "识图模型已保存", () => setChatKey(""));
                  }}
                >
                  {en ? "Save LLM Config" : "保存识图配置"}
                </Button>
              </div>

              <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
                <h3 className="text-[15px] font-semibold text-white">
                  {en ? "Cutout & Replicate (Optional)" : "抠图与 Replicate（可选）"}
                </h3>
                <p className="text-xs text-[#8B919D]">
                  {en
                    ? "Optional Replicate BiRefNet token for hair-level transparent PNG cutouts."
                    : "配置 Replicate Token 后优先走发丝级抠图，未配置时使用备用透明底模型。"}
                </p>
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={repToken}
                  onChange={(e) => setRepToken(e.target.value)}
                  placeholder={view?.cutoutReplicateTokenMasked ? `${view.cutoutReplicateTokenMasked}` : "r8_..."}
                  className={INPUT_CLS}
                />
                <Input
                  value={repModel}
                  onChange={(e) => setRepModel(e.target.value)}
                  placeholder={en ? "Replicate cutout model slug" : "Replicate 抠图模型名称"}
                  className={INPUT_CLS}
                />
                <Input
                  value={cutoutModel}
                  onChange={(e) => setCutoutModel(e.target.value)}
                  placeholder={en ? "Fallback OpenAI cutout model" : "备用透明底模型 ID"}
                  className={INPUT_CLS}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  className="border-white/[0.12] bg-white/[0.04] text-white"
                  onClick={async () => {
                    const p: Record<string, unknown> = {
                      replicateModel: repModel.trim(),
                      cutoutModel: cutoutModel.trim(),
                    };
                    if (repToken.trim().length >= 8) {
                      const enc = await encryptRsa(repToken.trim());
                      if (enc) p.encryptedReplicateToken = enc;
                      else p.replicateTokenPlain = repToken.trim();
                    }
                    await savePayload(p, en ? "Cutout config saved" : "抠图配置已保存", () => setRepToken(""));
                  }}
                >
                  {en ? "Save Cutout Config" : "保存抠图配置"}
                </Button>
              </div>
            </div>

            {/* Site Name */}
            <div className="rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <h3 className="text-[15px] font-semibold text-white">
                {en ? "Site Name" : "站点名称"}
              </h3>
              <div className="mt-3 flex max-w-md gap-2">
                <Input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Novaryns"
                  className={INPUT_CLS}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  className="h-[42px] border-white/[0.12] bg-white/[0.04] text-white"
                  onClick={() =>
                    void savePayload({ brandName: brandName.trim() }, en ? "Site name saved" : "站点名称已保存")
                  }
                >
                  {en ? "Save" : "保存"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {tab === "prompts" && (
          <div className="rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
            <AdminPrompts />
          </div>
        )}

        {tab === "storage" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <AdminStorage token={token ?? null} />
            </div>
            <div className="rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <AdminArtworks token={token ?? null} />
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <h3 className="text-[16px] font-semibold text-white">
                {en ? "Change Admin Password" : "修改管理员密码"}
              </h3>
              <Input
                type="password"
                autoComplete="new-password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder={en ? "New password (min 6 chars)" : "新密码（至少 6 位）"}
                className={INPUT_CLS}
              />
              <Input
                type="password"
                autoComplete="new-password"
                value={newPw2}
                onChange={(e) => setNewPw2(e.target.value)}
                placeholder={en ? "Confirm new password" : "再次输入确认"}
                className={INPUT_CLS}
              />
              <Button
                variant="gradient"
                size="sm"
                disabled={busy || newPw.length < 6}
                onClick={() => {
                  if (newPw !== newPw2) {
                    toast(en ? "Passwords do not match" : "两次密码不一致", "error");
                    return;
                  }
                  void savePayload(
                    { newAdminPassword: newPw },
                    en ? "Password updated" : "管理员密码已更新",
                    () => {
                      setNewPw("");
                      setNewPw2("");
                    }
                  );
                }}
              >
                <Check className="h-3.5 w-3.5" />
                {en ? "Update Password" : "更新密码"}
              </Button>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#14161D] p-6">
              <h3 className="text-[16px] font-semibold text-white">
                {en ? "Version & Updates" : "版本与更新"}
              </h3>
              <p className="text-xs text-[#8B919D]">
                {en
                  ? "Check GitHub main branch for the latest Ultra Community release."
                  : "检查 GitHub 主分支是否有新的 Ultra 社区版更新。"}
              </p>
              <Button
                variant="outline"
                size="sm"
                disabled={checkingUpdate}
                onClick={() => void checkUpdate()}
                className="border-white/[0.12] bg-white/[0.04] text-white"
              >
                {checkingUpdate ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                {en ? "Check for Updates" : "检查更新"}
              </Button>
              {updateInfo && (
                <div className="rounded-xl border border-white/[0.08] bg-[#0F1218] p-3 text-xs text-[#C9CDD5]">
                  <div>{en ? "Current" : "当前"}: {updateInfo.currentLabel || "-"}</div>
                  <div>{en ? "Latest" : "最新"}: {updateInfo.latestLabel || "-"}</div>
                  <div className="mt-1 font-medium text-white">
                    {updateInfo.updateAvailable
                      ? en
                        ? "Update available — pull latest image with install.sh"
                        : "发现新版本，重跑 install.sh 即可更新"
                      : en
                        ? "You're up to date"
                        : "已是最新版本"}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </UltraShell>
  );
}
