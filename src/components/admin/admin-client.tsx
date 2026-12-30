"use client";

import { useEffect, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { CommunityAdmin } from "@/components/admin/community-admin";
import { UltraShell } from "@/components/ultra/ultra-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/locale-context";

export function AdminClient() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [status, setStatus] = useState<"loading" | "ok" | "local-login">("loading");
  const [pw, setPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/admin/login", { cache: "no-store" });
        const d = (await r.json()) as { localAvailable?: boolean; localAuthed?: boolean };
        if (cancelled) return;
        if (d.localAuthed) setStatus("ok");
        else if (d.localAvailable) setStatus("local-login");
        else setStatus("ok"); // No password configured yet (e.g., local dev without DB)
      } catch {
        if (!cancelled) setStatus("local-login");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submitLocal(e: React.FormEvent) {
    e.preventDefault();
    if (!pw) return;
    setPwErr(null);
    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const d = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !d?.ok) {
        setPwErr(d?.error || (en ? "Invalid password" : "密码错误"));
        setPwBusy(false);
        return;
      }
      setPw("");
      setStatus("ok");
    } catch {
      setPwErr(en ? "Network error, please try again" : "网络错误，请重试");
      setPwBusy(false);
    }
  }

  if (status === "loading") {
    return (
      <UltraShell pageTitle={en ? "Admin" : "管理后台"}>
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#8B919D]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {en ? "Loading admin console…" : "正在加载管理后台…"}
        </div>
      </UltraShell>
    );
  }

  if (status === "local-login") {
    return (
      <UltraShell pageTitle={en ? "Admin Sign In" : "管理后台登录"}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <form
            onSubmit={submitLocal}
            className="w-full max-w-sm space-y-4 rounded-[24px] border border-white/[0.11] bg-[#14161D] p-7 shadow-2xl"
          >
            <div className="text-center">
              <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.1] bg-[rgba(var(--a1),0.12)]">
                <Lock className="h-5 w-5" style={{ color: "var(--acc)" }} />
              </div>
              <h1 className="text-[20px] font-semibold text-white">
                {en ? "Admin Password" : "输入管理员密码"}
              </h1>
              <p className="mt-1 text-xs text-[#8B919D]">
                {en ? "Use the password set during initial setup." : "使用安装向导中设置的管理员密码登录"}
              </p>
            </div>
            <Input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="••••••••"
              className="h-[44px] rounded-xl border-white/[0.1] bg-[#0F1218] text-white"
              autoFocus
            />
            {pwErr && <p className="text-xs text-red-400">{pwErr}</p>}
            <Button
              type="submit"
              variant="gradient"
              className="h-[44px] w-full rounded-xl font-semibold"
              disabled={pwBusy}
            >
              {pwBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {en ? "Sign In" : "进入后台"}
            </Button>
          </form>
        </div>
      </UltraShell>
    );
  }

  return <CommunityAdmin />;
}
