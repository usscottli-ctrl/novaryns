"use client";

import { useState } from "react";
import Link from "next/link";
import { UltraShell } from "@/components/ultra/ultra-shell";
import { useI18n } from "@/lib/i18n/locale-context";

type ToolItem = {
  href: string;
  cat: "ecom" | "edit" | "ops";
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  img: string;
};

const CATS = [
  { key: "all", zh: "全部", en: "All" },
  { key: "ecom", zh: "电商图文", en: "Commerce" },
  { key: "edit", zh: "修图处理", en: "Editing" },
  { key: "ops", zh: "上架辅助", en: "Listing Ops" },
] as const;

const TOOLS: ToolItem[] = [
  { href: "/generate", cat: "ecom", nameZh: "AI 生图", nameEn: "Image Studio", descZh: "文生图 / 图生图电商大片", descEn: "Text & product-to-scene studio", img: "/ultra/sample-single.webp" },
  { href: "/suite", cat: "ecom", nameZh: "一键套图", nameEn: "Full Suite", descZh: "主图 + 副图 + 详情整套出齐", descEn: "Hero, gallery & detail suite", img: "/ultra/sample-suite.webp" },
  { href: "/variations", cat: "ecom", nameZh: "图裂变", nameEn: "Variations", descZh: "一张商品图裂变多组场景", descEn: "Generate cohesive scene variants", img: "/demos/variation-after.webp" },
  { href: "/genchat", cat: "ecom", nameZh: "对话改图", nameEn: "Chat Edit", descZh: "自然语言多轮连续迭代", descEn: "Multi-turn conversational editing", img: "/ultra/sample-free.webp" },
  { href: "/cutout", cat: "edit", nameZh: "智能抠图", nameEn: "Smart Cutout", descZh: "发丝级透明底快速提取", descEn: "Hair-level transparent PNG", img: "/demos/cutout-combo.png" },
  { href: "/upscale", cat: "edit", nameZh: "高清放大", nameEn: "HD Upscale", descZh: "模糊图修复与超清放大", descEn: "Sharpen & upscale product shots", img: "/demos/upscale-after.webp" },
  { href: "/inpaint", cat: "edit", nameZh: "局部改图", nameEn: "Inpaint", descZh: "涂哪改哪，其余保持不动", descEn: "Edit selected regions cleanly", img: "/demos/inpaint-after.webp" },
  { href: "/fuse", cat: "edit", nameZh: "AI 融图", nameEn: "Image Fusion", descZh: "多图元素自然光影合成", descEn: "Seamless multi-image blending", img: "/demos/fusion-after.webp" },
  { href: "/style", cat: "edit", nameZh: "风格转换", nameEn: "Style Transfer", descZh: "保留主体结构一键换风格", descEn: "Restyle keeping core geometry", img: "/showcase/posters/hero-perfume.webp" },
  { href: "/dewrinkle", cat: "edit", nameZh: "服装去皱", nameEn: "Dewrinkle", descZh: "褶皱平滑还原挺括面料", descEn: "Smooth creases preserving fabric", img: "/showcase/suites/bag/s1.webp" },
  { href: "/dewatermark", cat: "edit", nameZh: "智能去水印", nameEn: "De-watermark", descZh: "自动清除水印与多余文字", descEn: "Remove watermarks & overlays", img: "/demos/inpaint-before.webp" },
  { href: "/extract", cat: "edit", nameZh: "白底提取", nameEn: "White BG Extract", descZh: "规范棚拍纯白底商品图", descEn: "Clean marketplace white background", img: "/ultra/sample-white.webp" },
  { href: "/avatar", cat: "edit", nameZh: "抠头像", nameEn: "Avatar Cutout", descZh: "人像主体精准裁剪抠出", descEn: "Portrait head & bust extraction", img: "/showcase/suites/jewelry/s2.webp" },
  { href: "/printfile", cat: "ops", nameZh: "印花提取", nameEn: "Print Extract", descZh: "提取服装/包装平面印花", descEn: "Extract flat print artwork", img: "/showcase/suites/lamp/s1.webp" },
  { href: "/ipcheck", cat: "ops", nameZh: "侵权检测", nameEn: "IP Risk Check", descZh: "识图辅助排查外观侵权风险", descEn: "Vision-based IP risk screening", img: "/showcase/suites/headphones/s1.webp" },
  { href: "/titles", cat: "ops", nameZh: "爆款标题", nameEn: "Title Generator", descZh: "按卖点批量生成电商标题", descEn: "SEO-ready product titles", img: "/showcase/posters/hero-espresso.webp" },
];

const FEATURED = [
  { href: "/suite", zh: "一键套图", en: "Full Suite", descZh: "主图 + 副图 + 详情一次出齐，整套光影统一", descEn: "Hero, gallery & detail shots with unified lighting", img: "/ultra/sample-suite.webp" },
  { href: "/generate", zh: "AI 生图工作台", en: "Image Studio", descZh: "支持自定义 OpenAI 兼容模型与 1K/2K/4K 输出", descEn: "BYOK OpenAI-compatible models at 1K/2K/4K", img: "/ultra/sample-single.webp" },
  { href: "/cutout", zh: "发丝级智能抠图", en: "Smart Cutout", descZh: "快速产出透明底 PNG，直通套图与详情排版", descEn: "Transparent PNG extraction ready for suites", img: "/ultra/sample-white.webp" },
];

export function UltraTools() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [cat, setCat] = useState<(typeof CATS)[number]["key"]>("all");

  const filtered = cat === "all" ? TOOLS : TOOLS.filter((t) => t.cat === cat);

  return (
    <UltraShell pageTitle={en ? "AI Toolbox" : "AI 工具箱"}>
      <div className="mx-auto max-w-[1312px]">
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {FEATURED.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="flex items-center gap-3.5 rounded-2xl border p-3.5 transition hover:border-[var(--acc)]"
              style={{
                background:
                  "linear-gradient(120deg, rgba(var(--a1),.12), rgba(var(--a2),.04) 60%), var(--panel)",
                borderColor: "rgba(var(--a1),.18)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.img}
                alt={en ? f.en : f.zh}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <b className="block text-[15px]">{en ? f.en : f.zh}</b>
                <p className="mt-1 line-clamp-2 text-xs text-[#A3ACB9]">
                  {en ? f.descEn : f.descZh}
                </p>
                <span
                  className="mt-2 inline-block rounded-lg px-3 py-1 text-xs font-bold"
                  style={{ background: "var(--grad)", color: "var(--onAcc)" }}
                >
                  {en ? "Launch" : "立即使用"}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-1.5">
          {CATS.map((c) => {
            const count = c.key === "all" ? TOOLS.length : TOOLS.filter((t) => t.cat === c.key).length;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setCat(c.key)}
                className="rounded-full border px-3.5 py-1.5 text-[13px] transition"
                style={{
                  background: cat === c.key ? "var(--panel)" : "transparent",
                  color: cat === c.key ? "var(--ink)" : "var(--sub)",
                  borderColor: cat === c.key ? "rgba(var(--a1),.4)" : "transparent",
                }}
              >
                {en ? c.en : c.zh} <span className="font-mono opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((t) => {
            const catLabel = CATS.find((x) => x.key === t.cat);
            return (
              <Link
                key={t.href}
                href={t.href}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#15181D] transition hover:border-[var(--acc)]"
              >
                <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-black/70 px-2 py-0.5 text-[11px] text-[#C9CDD5] backdrop-blur">
                  {en ? catLabel?.en : catLabel?.zh}
                </span>
                <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#0E1117]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.img}
                    alt={en ? t.nameEn : t.nameZh}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <b className="block text-sm text-white">{en ? t.nameEn : t.nameZh}</b>
                  <p className="mt-1 truncate text-xs text-[#A3ACB9]">
                    {en ? t.descEn : t.descZh}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </UltraShell>
  );
}
