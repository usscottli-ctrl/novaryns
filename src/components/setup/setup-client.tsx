"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, Sparkles, Loader2, Check, Copy, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/locale-context";
import { copyText } from "@/lib/clipboard";

const INPUT_CLS =
  "h-[44px] rounded-xl border-white/[0.1] bg-[#1A1E28] px-3.5 text-[14px] text-[#ECEEF2] placeholder:text-[#686E7D] focus-visible:border-[color:var(--acc)] focus-visible:bg-[#1F232E]";

export function SetupClient({ brand }: { brand: string }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const router = useRouter();

  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [siteName, setSiteName] = useState("");
  const [adminPw, setAdminPw] = useState("");
  const [adminPw2, setAdminPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit() {
    setError(null);
    if (apiKey.trim().length < 8) {
      setError(en ? "Please enter a valid API Key" : "请填写有效的 API Key");
      return;
    }
    if (adminPw.length < 6) {
      setError(en ? "Admin password must be at least 6 characters" : "管理员密码至少 6 位");
      return;
    }
    if (adminPw !== adminPw2) {
      setError(en ? "Passwords do not match" : "两次输入的密码不一致");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          baseUrl: baseUrl.trim(),
          siteName: siteName.trim(),
          adminPassword: adminPw,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error || (en ? "Save failed, please try again" : "保存失败，请稍后重试"));
        setBusy(false);
        return;
      }
      setDone(true);
    } catch {
      setError(en ? "Save failed, please try again" : "保存失败，请稍后重试");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0D0F12] px-4 py-10 text-[#ECEEF2]">
      <div className="w-full max-w-xl">
        <div className="mb-6 text-center">
          <div
            className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg"
            style={{ background: "var(--grad-acc)" }}
          >
            <Sparkles className="h-6 w-6 text-[#10131A]" />
          </div>
          <h1 className="text-[24px] font-semibold tracking-tight text-white">
            {en ? `Welcome to ${brand}` : `欢迎使用 ${brand}`}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#9EA6B5]">
            {en
              ? "Configure your OpenAI-compatible API key and admin password to launch."
              : "填写模型 API Key 与管理员密码，即可启动你的开源工作台。"}
          </p>
        </div>

        <div className="rounded-[24px] border border-white/[0.11] bg-[#14161D] p-6 shadow-2xl sm:p-8">
          {done ? (
            <div className="space-y-4 py-2">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15">
                  <Check className="h-6 w-6 text-emerald-400" />
                </div>
                <p className="text-[16px] font-semibold text-white">
                  {en ? "Setup Complete!" : "配置完成！"}
                </p>
                <p className="text-[13px] text-[#9EA6B5]">
                  {en ? "Save your admin password below before continuing." : "请先复制保存管理员密码，再进入工作台。"}
                </p>
              </div>
              <div className="space-y-2 rounded-xl border border-white/[0.1] bg-[#0F1218] p-4">
                <label className="text-[12px] font-medium text-[#8B919D]">
                  {en ? "Admin password" : "管理员密码"}
                </label>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-lg bg-[#1A1E28] px-3 py-2 font-mono text-[14px] text-white">
                    {adminPw}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/[0.14] bg-white/[0.04] text-white hover:bg-white/[0.1]"
                    onClick={async () => {
                      if (await copyText(adminPw)) {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      }
                    }}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? (en ? "Copied" : "已复制") : en ? "Copy" : "复制"}
                  </Button>
                </div>
                <p className="text-[12px] text-red-400">
                  {en
                    ? "Save this now — it won't be displayed again."
                    : "⚠️ 请务必保存！密码不会再次显示。"}
                </p>
              </div>
              <Button
                variant="gradient"
                className="h-[46px] w-full rounded-xl font-semibold"
                onClick={() => {
                  router.replace("/");
                  router.refresh();
                }}
              >
                {en ? "Enter Workspace" : "我已保存，进入工作台"}
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                  <KeyRound className="h-4 w-4" style={{ color: "var(--acc)" }} />
                  {en ? "OpenAI / Compatible API Key" : "OpenAI / 兼容接口 API Key"}
                  <span className="text-red-400">*</span>
                </label>
                <Input
                  type="password"
                  autoComplete="off"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className={INPUT_CLS}
                  disabled={busy}
                />
                <p className="text-[12px] text-[#8B919D]">
                  {en
                    ? "Encrypted at rest with AES-256-GCM. Bring your own OpenAI or compatible provider key."
                    : "请填写你自己的 OpenAI 官方或兼容服务商 API Key；服务端使用 AES-256-GCM 加密存储。"}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                  <Globe className="h-4 w-4" style={{ color: "var(--acc)" }} />
                  {en ? "Custom API Base URL (Optional)" : "自定义接口地址 Base URL（选填）"}
                </label>
                <Input
                  type="text"
                  autoComplete="off"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className={INPUT_CLS}
                  disabled={busy}
                />
                <p className="text-[12px] text-[#8B919D]">
                  {en
                    ? "Leave blank for official OpenAI API. Fill in your own compatible endpoint if needed."
                    : "留空默认直连官方接口；如需第三方 OpenAI 兼容服务商，请填写对应地址。"}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-white">
                  {en ? "Site Name (Optional)" : "站点名称（选填）"}
                </label>
                <Input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder={en ? "My AI Studio" : "例如：我的商图工作台"}
                  className={INPUT_CLS}
                  disabled={busy}
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                  <ShieldCheck className="h-4 w-4" style={{ color: "var(--acc)" }} />
                  {en ? "Admin Password" : "管理员密码"}
                  <span className="text-red-400">*</span>
                </label>
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={adminPw}
                  onChange={(e) => setAdminPw(e.target.value)}
                  placeholder={en ? "At least 6 characters" : "至少 6 位，用于登录管理后台"}
                  className={INPUT_CLS}
                  disabled={busy}
                />
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={adminPw2}
                  onChange={(e) => setAdminPw2(e.target.value)}
                  placeholder={en ? "Confirm password" : "再次输入确认"}
                  className={INPUT_CLS}
                  disabled={busy}
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {error}
                </p>
              )}

              <Button
                variant="gradient"
                className="h-[46px] w-full rounded-xl text-[15px] font-semibold"
                disabled={busy}
                onClick={() => void submit()}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? (en ? "Saving…" : "正在保存…") : en ? "Save & Launch" : "保存并启动"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
