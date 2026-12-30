"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  Image as ImageIcon,
  LayoutGrid,
  MessageSquare,
  Compass,
  FolderOpen,
  Settings,
  Globe,
  Github,
  LogOut,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useI18n } from "@/lib/i18n/locale-context";
import { useBrand } from "@/lib/brand-context";
import { UltraBrand } from "@/components/ultra/ultra-brand";
import "./ultra-theme.css";

const GITHUB_URL = "https://github.com/usscottli-ctrl/novaryns";

export function UltraShell({
  children,
  pageTitle,
  hideFooter = false,
}: {
  children: React.ReactNode;
  pageTitle?: string;
  hideFooter?: boolean;
}) {
  const path = usePathname() || "/";
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { openAuth } = useAuthModal();
  const { locale, setLocale } = useI18n();
  const brand = useBrand();
  const en = locale === "en";

  const [railCollapsed, setRailCollapsed] = useState(true);
  const [mobMoreOpen, setMobMoreOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("ultra_oss_rail");
      if (saved === "0") setRailCollapsed(false);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleRail = () => {
    setRailCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ultra_oss_rail", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const commercialUrl = en ? "https://novaryns.com" : "https://ai.starzeco.com";

  return (
    <div
      className="u-root"
      data-fx="4"
      data-rail={railCollapsed ? "1" : "0"}
      data-promo="0"
    >
      <div className="u-shell">
        <aside className="u-side">
          <div className="u-logo-row">
            <Link href="/" style={{ padding: 0, width: "auto" }} className="u-mtab-skip">
              <UltraBrand compact={railCollapsed} dark />
            </Link>
            <button
              type="button"
              className="u-fold"
              title={
                railCollapsed
                  ? en
                    ? "Expand sidebar"
                    : "展开侧栏"
                  : en
                    ? "Collapse sidebar"
                    : "收起侧栏"
              }
              onClick={toggleRail}
            >
              {railCollapsed ? "»" : "«"}
            </button>
          </div>

          <Link href="/" className={`u-mtab ${path === "/" ? "on" : ""}`}>
            <span className="u-ic">
              <Sparkles className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Create" : "创作"}</span>
          </Link>
          <Link href="/generate" className={`u-mtab ${path.startsWith("/generate") ? "on" : ""}`}>
            <span className="u-ic">
              <ImageIcon className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Generate" : "AI 生图"}</span>
          </Link>
          <Link href="/suite" className={`u-mtab ${path.startsWith("/suite") ? "on" : ""}`}>
            <span className="u-ic">
              <LayoutGrid className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Full Suite" : "一键套图"}</span>
          </Link>
          <Link href="/genchat" className={`u-hide-mob ${path.startsWith("/genchat") ? "on" : ""}`}>
            <span className="u-ic">
              <MessageSquare className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Chat Edit" : "对话改图"}</span>
          </Link>
          <Link href="/tools" className={`u-mtab ${path.startsWith("/tools") ? "on" : ""}`}>
            <span className="u-ic">
              <Compass className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Tools" : "工具箱"}</span>
          </Link>
          <Link href="/works" className={`u-hide-mob ${path.startsWith("/works") ? "on" : ""}`}>
            <span className="u-ic">
              <FolderOpen className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "Assets" : "作品资产"}</span>
          </Link>

          <button
            type="button"
            className="u-mtab u-mob-only"
            onClick={() => setMobMoreOpen(true)}
            aria-label={en ? "More menu" : "更多"}
          >
            <span className="u-ic">
              <Settings className="h-[17px] w-[17px]" />
            </span>
            <span>{en ? "More" : "更多"}</span>
          </button>

          <div className="u-bottom">
            <div className="u-vip">
              <b>{en ? "Ultra Community" : "Ultra 社区版"}</b>
              <p>
                {en
                  ? "Open-source single-user studio · AGPL-3.0"
                  : "开源单机版 · 自带 API Key 免费自部署"}
              </p>
              <a
                href={commercialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-[12px] font-bold transition hover:brightness-110"
                style={{ background: "var(--grad)", color: "var(--onAcc)" }}
              >
                {en ? "Explore Full Ultra" : "了解完整商业版"}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <Link href="/admin" className={path.startsWith("/admin") ? "on" : ""}>
              <span className="u-ic">
                <Settings className="h-[17px] w-[17px]" />
              </span>
              <span>{en ? "Admin" : "管理后台"}</span>
            </Link>

            <div
              className="u-me"
              onClick={() => (user ? router.push("/admin") : openAuth("sign-in"))}
            >
              <span className="u-me-av">
                {user ? (user.name || "A")[0].toUpperCase() : en ? "IN" : "登"}
              </span>
              <span className="u-me-nm truncate">
                {user ? (en ? "Admin" : "管理员") : en ? "Sign in" : "登录"}
              </span>
              {user && (
                <button
                  type="button"
                  title={en ? "Sign out" : "退出登录"}
                  onClick={(e) => {
                    e.stopPropagation();
                    void signOut();
                  }}
                  className="ml-auto rounded-md p-1 text-[#8B919D] hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </aside>

        <main className="u-main">
          <div className="u-mob-brand">
            <Link href="/">
              <UltraBrand compact={false} dark />
            </Link>
          </div>

          <div className={`u-topbar ${path === "/" && !pageTitle ? "u-home-top" : ""}`}>
            {pageTitle ? <h2 className="truncate text-lg font-semibold">{pageTitle}</h2> : <span />}

            <div className="u-acts">
              <button
                type="button"
                className="u-act-pill"
                title={en ? "Switch language" : "切换语言"}
                onClick={() => setLocale(en ? "zh" : "en")}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{en ? "中" : "EN"}</span>
              </button>

              <button
                type="button"
                className="u-act-pill u-hide-xs"
                onClick={() => router.push("/tools")}
              >
                {en ? "Toolbox" : "工具箱"}
              </button>

              <button
                type="button"
                className="u-act-pill"
                onClick={() => router.push("/works")}
              >
                {en ? "Assets" : "作品资产"}
              </button>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="u-act-pill u-hide-xs"
                title="GitHub"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>

              {user ? (
                <button
                  type="button"
                  className="u-act-pill"
                  onClick={() => router.push("/admin")}
                >
                  {en ? "Admin" : "管理后台"}
                </button>
              ) : (
                <button
                  type="button"
                  className="u-act-pill u-cr"
                  onClick={() => openAuth("sign-in")}
                >
                  {en ? "Sign in" : "登录"}
                </button>
              )}
            </div>
          </div>

          {children}

          {!hideFooter && (
            <footer className="u-wrap mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-6 text-xs text-[#9AA3B5]">
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/about" className="hover:text-[#ECEEF2]">
                  {en ? "About" : "关于"}
                </Link>
                <Link href="/contact" className="hover:text-[#ECEEF2]">
                  {en ? "Contact" : "联系"}
                </Link>
                <Link href="/terms" className="hover:text-[#ECEEF2]">
                  {en ? "Terms" : "服务条款"}
                </Link>
                <Link href="/privacy" className="hover:text-[#ECEEF2]">
                  {en ? "Privacy" : "隐私政策"}
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#ECEEF2]"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              </div>
              <div>
                © {new Date().getFullYear()} {brand.name || "Novaryns"} ·{" "}
                {en ? "Ultra Community Edition (AGPL-3.0)" : "Ultra 社区版 (AGPL-3.0)"}
              </div>
            </footer>
          )}
        </main>
      </div>

      {mobMoreOpen &&
        mounted &&
        createPortal(
          <div
            className="u-root fixed inset-0 z-[140] flex items-end bg-black/75 md:hidden"
            data-fx="4"
            style={{ minHeight: 0 }}
            onClick={() => setMobMoreOpen(false)}
          >
            <div
              className="w-full rounded-t-2xl border-t border-white/10 bg-[#14171D] p-5 pb-8 text-[#ECEEF2]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <b className="text-sm">{en ? "Workspace" : "更多功能"}</b>
                <button
                  type="button"
                  onClick={() => setMobMoreOpen(false)}
                  aria-label={en ? "Close" : "关闭"}
                >
                  <X className="h-5 w-5 text-[#9AA3B5]" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <Link
                  href="/works"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Assets" : "作品资产"}
                </Link>
                <Link
                  href="/genchat"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Chat Edit" : "对话改图"}
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Admin" : "管理后台"}
                </Link>
                <Link
                  href="/cutout"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Cutout" : "智能抠图"}
                </Link>
                <Link
                  href="/upscale"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Upscale" : "高清放大"}
                </Link>
                <Link
                  href="/inpaint"
                  onClick={() => setMobMoreOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#1B1F27] p-3 text-center"
                >
                  {en ? "Inpaint" : "局部改图"}
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
