"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { UltraBrand } from "@/components/ultra/ultra-brand";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useI18n } from "@/lib/i18n/locale-context";
import { lockBodyScroll } from "@/lib/utils";

type ShowcaseSlide = {
  id: string;
  type: "video" | "image";
  src: string;
  poster?: string;
  mediaClass: string;
  badgeZh: string;
  badgeEn: string;
  titleZh: [string, string];
  titleEn: [string, string];
  descZh: string;
  descEn: string;
};

const LOGIN_SLIDES: ShowcaseSlide[] = [
  {
    id: "suite",
    type: "video",
    src: "/nw/dv01.mp4",
    poster: "/nw/dv01.webp",
    mediaClass: "object-[64%_50%]",
    badgeZh: "Ultra 社区版",
    badgeEn: "Ultra Community",
    titleZh: ["一键出齐整套", "高转化电商视觉"],
    titleEn: ["One Photo to a Full", "Conversion-Ready Suite"],
    descZh: "自带 API Key 免费自部署，深色旗舰工作台即刻开用",
    descEn: "Self-hosted with your own API key in a dark flagship studio",
  },
  {
    id: "studio",
    type: "image",
    src: "/showcase/suites/headphones/s1.webp",
    mediaClass: "object-center",
    badgeZh: "棚拍级工业光影",
    badgeEn: "Studio-Grade Lighting",
    titleZh: ["大师级布光", "全品类质感直出"],
    titleEn: ["Master Studio Light", "For Every Category"],
    descZh: "支持 OpenAI 官方及任意 OpenAI 兼容模型接口",
    descEn: "Works with OpenAI and any OpenAI-compatible API endpoint",
  },
  {
    id: "edit",
    type: "image",
    src: "/showcase/suites/bag/s1.webp",
    mediaClass: "object-[50%_22%]",
    badgeZh: "16 款图像工具",
    badgeEn: "16 Image Tools",
    titleZh: ["生图 · 套图 · 抠图", "一站式电商修图流"],
    titleEn: ["Generate, Suite & Cutout", "All in One Workflow"],
    descZh: "涵盖智能抠图、高清放大、局部改图与多轮对话精修",
    descEn: "Cutout, upscale, inpainting, and multi-turn chat editing built in",
  },
  {
    id: "luxury",
    type: "image",
    src: "/showcase/posters/hero-perfume.webp",
    mediaClass: "object-[50%_30%]",
    badgeZh: "AGPL-3.0 开源",
    badgeEn: "AGPL-3.0 Open Source",
    titleZh: ["数据本地掌控", "零商业订阅锁定"],
    titleEn: ["Own Your Data", "Zero Lock-In"],
    descZh: "Docker 一键部署，本地磁盘或自选 R2 对象存储",
    descEn: "One-command Docker deploy with local disk or Cloudflare R2",
  },
];

const FEATURE_TAGS_ZH = ["AI 生图", "一键套图", "AI 工具箱"];
const FEATURE_TAGS_EN = ["Image Gen", "Full Suite", "AI Toolbox"];

export function AuthModal() {
  const { open, mode, openAuth, closeAuth, setMode } = useAuthModal();
  const { user } = useAuth();
  const { locale } = useI18n();
  const isEn = locale === "en";
  const L = (z: string, e: string) => (isEn ? e : z);
  const params = useSearchParams();
  const downOnBackdrop = useRef(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const a = params.get("auth");
    if (a === "sign-in" || a === "sign-up") openAuth("sign-in");
  }, [params, openAuth]);

  useEffect(() => {
    if (open && user) closeAuth();
  }, [open, user, closeAuth]);

  useEffect(() => {
    if (!open) {
      setSlideIdx(0);
      setPaused(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuth();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockBodyScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [open, closeAuth]);

  useEffect(() => {
    if (!open || paused) return;
    const iv = setInterval(() => {
      setSlideIdx((i) => (i + 1) % LOGIN_SLIDES.length);
    }, 5500);
    return () => clearInterval(iv);
  }, [open, paused]);

  if (!open) return null;

  const activeSlide = LOGIN_SLIDES[slideIdx] ?? LOGIN_SLIDES[0];
  const featureTags = isEn ? FEATURE_TAGS_EN : FEATURE_TAGS_ZH;

  return (
    <div
      className="u-root fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto px-4 py-6 sm:py-10 backdrop-blur-md"
      data-fx="4"
      style={{ minHeight: 0, background: "rgba(0, 0, 0, 0.76)" }}
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) closeAuth();
      }}
    >
      <div
        className="relative grid w-full max-w-[440px] md:max-w-[840px] md:grid-cols-[376px_1fr] md:min-h-[580px] overflow-hidden rounded-[26px] border border-white/[0.11] bg-[#14161D] text-[#ECEEF2] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.92)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative hidden md:flex flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-[#0B0D12] select-none"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {LOGIN_SLIDES.map((s, idx) => {
            const active = idx === slideIdx;
            const cls = `absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${s.mediaClass} ${
              active
                ? "opacity-100 scale-100"
                : "opacity-0 scale-[1.04] pointer-events-none"
            }`;
            return s.type === "video" ? (
              <div key={s.id} className={cls}>
                {s.poster && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={s.poster}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${s.mediaClass}`}
                  />
                )}
                <video
                  src={s.src}
                  poster={s.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className={`absolute inset-0 h-full w-full object-cover ${s.mediaClass}`}
                />
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img key={s.id} src={s.src} alt="" className={cls} />
            );
          })}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08090E]/80 via-[#08090E]/15 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090E] via-[#08090E]/82 via-[34%] to-transparent" />
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full opacity-45 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(var(--a1), 0.35), rgba(var(--a2), 0.14) 55%, transparent 78%)",
            }}
          />

          <div className="relative z-10 flex items-center justify-between gap-3 p-6">
            <UltraBrand dark />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.16] bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
              <Sparkles className="h-3 w-3 shrink-0" style={{ color: "var(--acc)" }} />
              {isEn ? activeSlide.badgeEn : activeSlide.badgeZh}
            </span>
          </div>

          <div className="relative z-10 px-7 pb-7 pt-12">
            <h2 className="text-[24px] font-semibold leading-[1.28] tracking-[-0.02em]">
              <span className="block text-white">
                {isEn ? activeSlide.titleEn[0] : activeSlide.titleZh[0]}
              </span>
              <span
                className="block bg-clip-text text-transparent"
                style={{ backgroundImage: "var(--grad)" }}
              >
                {isEn ? activeSlide.titleEn[1] : activeSlide.titleZh[1]}
              </span>
            </h2>
            <p className="mt-2.5 text-[12.5px] leading-[1.6] text-white/70">
              {isEn ? activeSlide.descEn : activeSlide.descZh}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {featureTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div
              className="mt-5 flex items-center justify-center gap-2"
              role="tablist"
              aria-label={L("切换展示内容", "Switch showcase slide")}
            >
              {LOGIN_SLIDES.map((s, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${L("展示图", "Slide")} ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-[5px] rounded-full transition-all duration-300 ${
                      active ? "w-6 bg-white" : "w-[6px] bg-white/30 hover:bg-white/60"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative isolate flex flex-col justify-center bg-[#14161D] px-7 py-8 sm:px-10 sm:py-10">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 50% -10%, rgba(var(--a1), 0.13), rgba(var(--a2), 0.05) 55%, transparent 80%)",
            }}
          />

          <button
            type="button"
            onClick={closeAuth}
            aria-label={L("关闭", "Close")}
            className="absolute right-4 top-4 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.04] text-white/55 transition-colors hover:bg-white/[0.11] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative z-10 mb-5 flex items-center justify-center md:hidden">
            <UltraBrand dark />
          </div>

          <div className="mx-auto w-full max-w-[356px]">
            <AuthForm mode={mode} compact noRedirect onSwitchMode={setMode} />
          </div>
        </div>
      </div>
    </div>
  );
}
