"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { OPERATOR_EMAIL } from "@/lib/operator";
import { useI18n } from "@/lib/i18n/locale-context";
import { useBrand } from "@/lib/brand-context";
import { cn } from "@/lib/utils";

const INPUT_CLS =
  "h-[46px] rounded-xl border-white/[0.09] bg-[#1C1F28] px-3.5 text-[14px] text-[#ECEEF2] placeholder:text-[#686E7D] hover:border-white/[0.16] focus-visible:border-[color:var(--acc)] focus-visible:bg-[#1F232E] focus-visible:ring-[3px] focus-visible:ring-[rgba(var(--a1),0.16)]";

export function AuthForm({
  compact = false,
  noRedirect = false,
}: {
  mode?: "sign-in" | "sign-up";
  compact?: boolean;
  noRedirect?: boolean;
  onSwitchMode?: (m: "sign-in" | "sign-up") => void;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useAuth();
  const { locale } = useI18n();
  const { name: brandName } = useBrand();
  const en = locale === "en";

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [localAvailable, setLocalAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/admin/login");
        const d = (await r.json()) as { localAvailable?: boolean };
        if (!cancelled) setLocalAvailable(!!d.localAvailable);
      } catch {
        if (!cancelled) setLocalAvailable(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const nextUrl = params.get("redirect") || "/";
  const pwMode = localAvailable === true;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (pwMode) {
      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        const d = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        if (!res.ok || !d?.ok) {
          setError(d?.error || (en ? "Invalid password" : "密码错误"));
          setLoading(false);
          return;
        }
        signIn(OPERATOR_EMAIL);
        setTimeout(() => {
          if (!noRedirect) router.push(nextUrl);
        }, 300);
      } catch {
        setError(en ? "Network error, please try again" : "网络错误，请重试");
        setLoading(false);
      }
      return;
    }

    signIn(email.trim() || OPERATOR_EMAIL);
    setTimeout(() => {
      if (!noRedirect) router.push(nextUrl);
    }, 300);
  }

  return (
    <div className={cn("w-full space-y-5", !compact && "mx-auto max-w-sm py-20")}>
      <div className="text-center">
        <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.1] bg-[rgba(var(--a1),0.12)]">
          <Lock className="h-5 w-5" style={{ color: "var(--acc)" }} />
        </div>
        <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white">
          {en ? "Admin Sign In" : "管理员登录"}
        </h1>
        <p className="mt-1.5 text-[13px] text-[#8B919D]">
          {pwMode
            ? en
              ? `Enter the password set during ${brandName || "Novaryns"} setup`
              : "输入安装向导中设置的管理员密码"
            : en
              ? "Local single-user demo mode — enter any email to continue"
              : "单机演示模式，输入邮箱即可进入"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!pwMode && (
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-white/65">
              {en ? "Email" : "邮箱"}
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@local.dev"
              className={INPUT_CLS}
              required
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-white/65">
            {en ? "Password" : "管理员密码"}
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            minLength={pwMode ? 6 : undefined}
            className={INPUT_CLS}
            required={pwMode}
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="gradient"
          className="h-[46px] w-full rounded-xl text-[15px] font-semibold tracking-wide"
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {en ? "Sign in" : "进入工作台"}
        </Button>
      </form>

      <p className="text-center text-[12px] leading-relaxed text-[#7F8696]">
        {en
          ? "Novaryns Ultra Community Edition · Single-user BYOK"
          : "Novaryns Ultra 社区版 · 单机自用（自带 API Key）"}
      </p>
    </div>
  );
}
