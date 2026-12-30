"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Plus,
  Scissors,
  Sparkles,
  Wand2,
  X,
  ZoomIn,
} from "lucide-react";
import { UltraShell } from "@/components/ultra/ultra-shell";
import { useI18n } from "@/lib/i18n/locale-context";
import { setPendingRefs } from "@/lib/pending-refs";
import { useToast } from "@/components/ui/toast";

type ModeKey = "generate" | "suite" | "cutout" | "upscale" | "inpaint" | "genchat";

const MODES: {
  key: ModeKey;
  labelZh: string;
  labelEn: string;
  href: string;
  placeholderZh: string;
  placeholderEn: string;
  exampleZh: string;
  exampleEn: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "generate",
    labelZh: "单图生图",
    labelEn: "Image Gen",
    href: "/generate",
    placeholderZh: "描述你想要的商品场景、光线与构图，例如：极简洞石台面，晨光折射，浅景深商业大片",
    placeholderEn: "Describe scene, lighting, and angle — e.g. minimalist travertine pedestal, warm morning sunlight",
    exampleZh: "琥珀玻璃香水瓶放在暖色洞石台面，斜射阳光穿过瓶身形成金色折射光斑，棚拍商业静物摄影",
    exampleEn: "Amber glass perfume bottle on warm travertine stone, golden sunlight caustics, luxury editorial photography",
    icon: <ImageIcon className="h-[15px] w-[15px]" />,
  },
  {
    key: "suite",
    labelZh: "一键套图",
    labelEn: "Full Suite",
    href: "/suite",
    placeholderZh: "上传商品图，输入核心卖点，自动规划 1 主图 + 4 副图 + 8 详情图整套电商视觉",
    placeholderEn: "Upload a product photo and selling points to generate 1 hero + 4 gallery + 8 detail shots",
    exampleZh: "高端拉丝金属无线降噪耳机，主打主动降噪、40 小时续航与舒适耳罩",
    exampleEn: "Brushed aluminum wireless ANC headphones highlighting quiet comfort and 40h battery life",
    icon: <Layers className="h-[15px] w-[15px]" />,
  },
  {
    key: "cutout",
    labelZh: "智能抠图",
    labelEn: "Cutout",
    href: "/cutout",
    placeholderZh: "一键上传商品或人像图，前往发丝级透明底抠图工具",
    placeholderEn: "Upload a product or portrait and jump to hair-level transparent PNG extraction",
    exampleZh: "",
    exampleEn: "",
    icon: <Scissors className="h-[15px] w-[15px]" />,
  },
  {
    key: "upscale",
    labelZh: "高清放大",
    labelEn: "Upscale",
    href: "/upscale",
    placeholderZh: "模糊旧图、小图无损清晰修复与分辨率提升",
    placeholderEn: "Restore and upscale low-res product photos to crisp commercial clarity",
    exampleZh: "",
    exampleEn: "",
    icon: <ZoomIn className="h-[15px] w-[15px]" />,
  },
  {
    key: "inpaint",
    labelZh: "局部改图",
    labelEn: "Inpaint",
    href: "/inpaint",
    placeholderZh: "涂抹画面中需要修改的局部区域，其余产品细节原样保留",
    placeholderEn: "Brush over any region to replace or fix while keeping the rest untouched",
    exampleZh: "把桌面背景换成浅胡桃木纹理，保留瓶身主体与阴影不变",
    exampleEn: "Replace tabletop with light walnut wood while keeping the bottle and shadow unchanged",
    icon: <Wand2 className="h-[15px] w-[15px]" />,
  },
  {
    key: "genchat",
    labelZh: "对话改图",
    labelEn: "Chat Edit",
    href: "/genchat",
    placeholderZh: "像和设计师聊天一样迭代画面，一句指令连续调整",
    placeholderEn: "Iterate visually through chat instructions, refining step by step",
    exampleZh: "帮我把光线改成温暖傍晚侧逆光，并增加轻微水雾质感",
    exampleEn: "Shift lighting to warm golden-hour rim light with subtle mist in the background",
    icon: <MessageSquare className="h-[15px] w-[15px]" />,
  },
];

const QUICK_CARDS = [
  {
    titleZh: "一键套图",
    titleEn: "Full Suite",
    descZh: "主图 + 副图 + 详情整套出齐",
    descEn: "Hero, gallery & A+ detail shots in one flow",
    img: "/ultra/sample-suite.webp",
    href: "/suite",
  },
  {
    titleZh: "AI 生图",
    titleEn: "Image Studio",
    descZh: "文生图 / 图生图商业级质感",
    descEn: "Text-to-image & product-to-scene studio",
    img: "/ultra/sample-single.webp",
    href: "/generate",
  },
  {
    titleZh: "智能抠图",
    titleEn: "Smart Cutout",
    descZh: "发丝级透明底快速提取",
    descEn: "Hair-level transparent PNG cutout",
    img: "/ultra/sample-white.webp",
    href: "/cutout",
  },
  {
    titleZh: "高清放大",
    titleEn: "HD Upscale",
    descZh: "细节修复与高分辨率导出",
    descEn: "Sharpen textures & boost resolution",
    img: "/demos/upscale-after.webp",
    href: "/upscale",
  },
  {
    titleZh: "局部改图",
    titleEn: "Inpaint",
    descZh: "涂哪改哪，主体严格锁定",
    descEn: "Targeted edits without changing product",
    img: "/demos/inpaint-after.webp",
    href: "/inpaint",
  },
  {
    titleZh: "对话改图",
    titleEn: "Chat Edit",
    descZh: "多轮自然语言连续精修",
    descEn: "Multi-turn conversational editing",
    img: "/ultra/sample-free.webp",
    href: "/genchat",
  },
];

type ShowcaseItem = {
  id: string;
  src: string;
  titleZh: string;
  titleEn: string;
  catZh: string;
  catEn: string;
  promptZh: string;
  promptEn: string;
};

const SHOWCASE: ShowcaseItem[] = [
  {
    id: "perfume",
    src: "/showcase/posters/hero-perfume.webp",
    titleZh: "琥珀香水洞石海报",
    titleEn: "Amber Perfume Travertine",
    catZh: "美妆香氛",
    catEn: "Fragrance",
    promptZh: "琥珀色异形玻璃香水瓶放在暖调洞石台面上，强阳光斜射形成通透折射光斑，背景天然矿石纹理，奢品商业摄影",
    promptEn: "Sculptural amber glass perfume bottle on warm travertine marble, sunlit caustic reflections, luxury editorial still life",
  },
  {
    id: "headphones",
    src: "/showcase/suites/headphones/s1.webp",
    titleZh: "金属降噪耳机主图",
    titleEn: "Wireless ANC Headphones",
    catZh: "3C 数码",
    catEn: "Audio Tech",
    promptZh: "银灰拉丝铝金属头戴式降噪耳机悬浮于深邃黑蓝棚拍背景，精准轮廓光勾勒皮质耳罩质感，极简工业设计大片",
    promptEn: "Brushed silver aluminum wireless headphones floating over deep studio backdrop with crisp rim lighting",
  },
  {
    id: "bag",
    src: "/showcase/suites/bag/s1.webp",
    titleZh: "焦糖托特包街拍",
    titleEn: "Leather Tote Street Look",
    catZh: "箱包服饰",
    catEn: "Fashion",
    promptZh: "气质模特身着米色系带风衣手提焦糖色头层牛皮托特包，漫步欧式暖色拱廊街道，柔和自然光街拍大片",
    promptEn: "Editorial street shot of model in beige trench coat carrying cognac leather tote bag under sunlit stone colonnade",
  },
  {
    id: "jewelry",
    src: "/showcase/suites/jewelry/s2.webp",
    titleZh: "珍珠吊坠黑丝绸静物",
    titleEn: "Pearl Pendant on Silk",
    catZh: "珠宝配饰",
    catEn: "Jewelry",
    promptZh: "18K 金细链淡水珍珠吊坠平铺在黑色波纹真丝缎面上，柔和暖金顶侧光呈现高级光泽与金属细腻反光",
    promptEn: "Gold chain pearl pendant draped across flowing black silk satin, subtle warm directional lighting, luxury macro shot",
  },
  {
    id: "sunglasses",
    src: "/showcase/posters/hero-sunglasses.webp",
    titleZh: "玳瑁墨镜户外日光",
    titleEn: "Tortoise Sunglasses",
    catZh: "配饰鞋服",
    catEn: "Eyewear",
    promptZh: "经典玳瑁框琥珀茶色镜片太阳镜放置在阳光洒满的米黄石灰石阶梯上，镜片倒映建筑与树影，清爽度假感",
    promptEn: "Tortoiseshell sunglasses resting on sunlit travertine stone steps casting warm amber shadows",
  },
  {
    id: "lamp",
    src: "/showcase/suites/lamp/s1.webp",
    titleZh: "黄铜磨砂台灯氛围",
    titleEn: "Brass Mushroom Lamp",
    catZh: "家居灯饰",
    catEn: "Home Living",
    promptZh: "黄铜拉丝底座磨砂玻璃蘑菇台灯放置在胡桃木边柜上，傍晚暖黄灯光柔和照亮微水泥墙面，窗外蓝调黄昏",
    promptEn: "Brushed brass and opal glass mushroom lamp glowing warmly on walnut console at twilight",
  },
  {
    id: "serum",
    src: "/showcase/suites/serum/s1.webp",
    titleZh: "护肤精华水润主图",
    titleEn: "Botanical Serum Shot",
    catZh: "美妆护肤",
    catEn: "Skincare",
    promptZh: "极简磨砂玻璃精华滴管瓶搭配纯净水波光影与自然植物剪影，通透清新护肤品商业主图",
    promptEn: "Minimalist frosted glass skincare serum bottle with crisp water caustics and soft natural light",
  },
  {
    id: "espresso",
    src: "/showcase/posters/hero-espresso.webp",
    titleZh: "意式咖啡机棚拍",
    titleEn: "Espresso Machine Studio",
    catZh: "厨电家居",
    catEn: "Appliances",
    promptZh: "高端不锈钢意式半自动咖啡机正在萃取浓厚油脂浓缩咖啡，暖调质感台面与柔和侧光，品质生活大片",
    promptEn: "Stainless espresso machine pulling rich crema shot in warm minimalist kitchen studio",
  },
  {
    id: "kettle",
    src: "/showcase/suites/kettle/s1.webp",
    titleZh: "手冲壶极简场景",
    titleEn: "Pour-Over Kettle",
    catZh: "茶饮厨具",
    catEn: "Kitchen",
    promptZh: "哑光极简细口手冲壶置于温润原木桌面，轻柔热气升腾，自然晨光勾勒金属弧度",
    promptEn: "Matte gooseneck pour-over kettle on warm oak table with delicate rising steam and morning light",
  },
  {
    id: "sneaker",
    src: "/showcase/posters/hero-sneaker.webp",
    titleZh: "运动跑鞋动感海报",
    titleEn: "Performance Sneaker",
    catZh: "运动鞋服",
    catEn: "Footwear",
    promptZh: "现代流线型运动跑鞋斜向悬置，戏剧性棚拍光影突出鞋面网布与中底结构细节",
    promptEn: "Sculpted athletic sneaker angled dynamically in dramatic studio lighting highlighting knit and sole texture",
  },
];

const RATIOS = ["1:1", "3:4", "4:3", "9:16", "16:9"] as const;
const RESOLUTIONS = ["1K", "2K", "4K"] as const;

export function UltraHome() {
  const router = useRouter();
  const { locale } = useI18n();
  const { toast } = useToast();
  const en = locale === "en";

  const [mode, setMode] = useState<ModeKey>("generate");
  const [prompt, setPrompt] = useState("");
  const [ratio, setRatio] = useState<(typeof RATIOS)[number]>("3:4");
  const [res, setRes] = useState<(typeof RESOLUTIONS)[number]>("2K");
  const [fileName, setFileName] = useState("");
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [preview, setPreview] = useState<ShowcaseItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeMode = MODES.find((m) => m.key === mode) || MODES[0];

  const handleLaunch = () => {
    if (fileObj) {
      setPendingRefs([fileObj]);
    }
    const qs = new URLSearchParams();
    if (prompt.trim()) qs.set("prompt", prompt.trim());
    if (mode === "generate") {
      qs.set("ratio", ratio);
      qs.set("res", res);
    }
    const query = qs.toString();
    router.push(query ? `${activeMode.href}?${query}` : activeMode.href);
  };

  const handleCopyPrompt = async (txt: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      toast(en ? "Prompt copied" : "提示词已复制", "success");
    } catch {
      toast(en ? "Copy failed" : "复制失败", "error");
    }
  };

  const commercialUrl = en ? "https://novaryns.com" : "https://ai.starzeco.com";

  return (
    <UltraShell>
      <div className="u-wrap pb-12">
        {/* Hero */}
        <section className="u-hero">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-1 text-[12px] text-[#C9D1DE]">
            <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--acc)" }} />
            <span>
              {en
                ? "Novaryns Ultra Community · Free & Open-Source"
                : "Novaryns Ultra 社区版 · 开源免费自部署"}
            </span>
          </div>

          <h1 className="mx-auto max-w-[820px] text-[30px] font-bold leading-[1.18] tracking-[-0.03em] sm:text-[42px]">
            <span className="text-white">
              {en ? "Turn One Product Photo Into " : "一张商品图，"}
            </span>
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "var(--grad)" }}
            >
              {en ? "Studio Commercial Visuals" : "做出整套商业大片"}
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-[600px] text-[14px] text-[#9EA6B5]">
            {en
              ? "Self-hosted AI e-commerce visual studio with your own API key — zero subscription locks, dark flagship UI."
              : "自带 API Key 单机运行，零订阅锁、无广告干扰，开箱即享全新深色工作台体验。"}
          </p>

          {/* Interactive Composer */}
          <div className="u-box mx-auto mt-7 max-w-[880px] text-left">
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {MODES.map((m) => {
                const on = m.key === mode;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMode(m.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition ${
                      on
                        ? "bg-white/[0.12] text-white"
                        : "text-[#9EA6B5] hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span style={on ? { color: "var(--acc)" } : undefined}>{m.icon}</span>
                    {en ? m.labelEn : m.labelZh}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFileObj(f);
                    setFileName(f.name);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-[84px] w-full shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/[0.18] bg-white/[0.03] px-3 text-[11.5px] text-[#9EA6B5] transition hover:border-[var(--acc)] hover:text-white sm:w-[96px]"
              >
                {fileName ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span className="max-w-full truncate">
                  {fileName || (en ? "Upload Photo" : "上传参考图")}
                </span>
              </button>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder={en ? activeMode.placeholderEn : activeMode.placeholderZh}
                className="min-h-[84px] flex-1 resize-none rounded-xl border border-white/[0.08] bg-[#0F1218] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#ECEEF2] placeholder:text-[#6B7280] focus:border-[var(--acc)] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                {mode === "generate" && (
                  <>
                    <select
                      value={ratio}
                      onChange={(e) => setRatio(e.target.value as (typeof RATIOS)[number])}
                      className="h-8 rounded-lg border border-white/[0.1] bg-[#181C24] px-2.5 text-[#ECEEF2] outline-none"
                    >
                      {RATIOS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <select
                      value={res}
                      onChange={(e) => setRes(e.target.value as (typeof RESOLUTIONS)[number])}
                      className="h-8 rounded-lg border border-white/[0.1] bg-[#181C24] px-2.5 text-[#ECEEF2] outline-none"
                    >
                      {RESOLUTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                {(en ? activeMode.exampleEn : activeMode.exampleZh) && (
                  <button
                    type="button"
                    onClick={() =>
                      setPrompt(en ? activeMode.exampleEn : activeMode.exampleZh)
                    }
                    className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[#B2BAC9] transition hover:border-white/20 hover:text-white"
                  >
                    {en ? "Try example" : "填入示例"}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleLaunch}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-5 text-[13.5px] font-bold shadow-lg transition hover:brightness-110"
                style={{ background: "var(--grad)", color: "var(--onAcc)" }}
              >
                <span>{en ? `Open ${activeMode.labelEn}` : `进入${activeMode.labelZh}`}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Quick-Launch Community Tools */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-white">
              {en ? "Core Workflows" : "核心工作流"}
            </h2>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1 text-[13px] text-[#9EA6B5] hover:text-white"
            >
              {en ? "All 16 tools" : "全部 16 款工具"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {QUICK_CARDS.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#15181D] transition hover:-translate-y-0.5 hover:border-[rgba(var(--a1),0.45)]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0E1117]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.img}
                    alt={en ? c.titleEn : c.titleZh}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <b className="block truncate text-[13.5px] font-semibold text-white">
                    {en ? c.titleEn : c.titleZh}
                  </b>
                  <p className="mt-0.5 truncate text-[11.5px] text-[#8B919D]">
                    {en ? c.descEn : c.descZh}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Curated Showcase Gallery */}
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-white">
                {en ? "Showcase Examples" : "商业视觉示例"}
              </h2>
              <p className="mt-1 text-[12.5px] text-[#8B919D]">
                {en
                  ? "Click any image to inspect its prompt and open it in the studio"
                  : "点击任意图片查看提示词，一键带入工作台生成"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {SHOWCASE.map((item) => (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setPreview(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPreview(item);
                  }
                }}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#15181D] transition hover:-translate-y-0.5 hover:border-[rgba(var(--a1),0.45)]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E1117]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={en ? item.titleEn : item.titleZh}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-10 opacity-0 transition group-hover:opacity-100">
                    <span
                      className="inline-flex h-8 w-full items-center justify-center rounded-lg text-[12px] font-bold"
                      style={{ background: "var(--grad)", color: "var(--onAcc)" }}
                    >
                      {en ? "Use Prompt" : "查看提示词"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <b className="min-w-0 truncate text-[12.5px] font-medium text-[#ECEEF2]">
                    {en ? item.titleEn : item.titleZh}
                  </b>
                  <span className="shrink-0 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] text-[#9EA6B5]">
                    {en ? item.catEn : item.catZh}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Honest Community vs Ultra Commercial Comparison */}
        <section
          className="mt-12 rounded-2xl border border-white/[0.1] p-6 sm:p-8"
          style={{
            background:
              "linear-gradient(125deg, rgba(var(--a1),0.09), rgba(var(--a2),0.06) 55%, rgba(20,22,29,0.96))",
          }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-[680px]">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#DDE1EA]">
                {en ? "Open-Core Editions" : "版本对比"}
              </span>
              <h3 className="mt-2.5 text-[20px] font-bold text-white">
                {en
                  ? "Need multi-user billing, 16,300+ templates & AI video?"
                  : "需要多用户运营、16,300+ 灵感广场与 AI 视频？"}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#B2BAC9]">
                {en
                  ? "You're running Novaryns Ultra Community (single-user BYOK, AGPL-3.0). The full commercial Ultra edition adds SMS/WeChat/Google auth, credit billing & cashier, 16,300+ Inspiration Plaza, viral video/carousel replication, 24-pose try-on & ghost mannequin, Agent Canvas, and full operations admin."
                  : "当前为 Novaryns Ultra 社区开源版（单机自用、自带 API Key、AGPL-3.0）。完整商业版 Ultra 独享：多用户注册与短信/微信扫码登录、积分收银台、16,300+ 灵感广场一键做同款、爆款视频/图文复刻、24 姿势试穿与隐形人台、Agent 画布及融合运营后台。"}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <a
                href={commercialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-[13.5px] font-bold transition hover:brightness-110"
                style={{ background: "var(--grad)", color: "var(--onAcc)" }}
              >
                {en ? "Try Full Ultra" : "体验完整 Ultra"}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href="/admin"
                className="inline-flex h-10 items-center rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 text-[13.5px] font-medium text-white transition hover:bg-white/[0.1]"
              >
                {en ? "Configure API" : "配置 API 接口"}
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Prompt Preview Modal */}
      {preview &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="u-root fixed inset-0 z-[130] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            data-fx="4"
            style={{ minHeight: 0 }}
            onClick={() => setPreview(null)}
          >
            <div
              className="grid w-full max-w-[780px] overflow-hidden rounded-2xl border border-white/[0.12] bg-[#14161D] text-[#ECEEF2] shadow-2xl md:grid-cols-[360px_1fr]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#0B0D12]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.src}
                  alt={en ? preview.titleEn : preview.titleZh}
                  className="h-full max-h-[420px] w-full object-cover md:max-h-none"
                />
              </div>
              <div className="relative flex flex-col justify-between p-6">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[#9EA6B5] hover:bg-white/[0.12] hover:text-white"
                  aria-label={en ? "Close" : "关闭"}
                >
                  <X className="h-4 w-4" />
                </button>
                <div>
                  <span className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] text-[#B2BAC9]">
                    {en ? preview.catEn : preview.catZh}
                  </span>
                  <h3 className="mt-2 text-[20px] font-semibold text-white">
                    {en ? preview.titleEn : preview.titleZh}
                  </h3>
                  <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#0F1218] p-3.5 text-[13px] leading-relaxed text-[#C9CDD5]">
                    {en ? preview.promptEn : preview.promptZh}
                  </div>
                </div>
                <div className="mt-6 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyPrompt(en ? preview.promptEn : preview.promptZh)
                    }
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] text-[13px] font-medium text-white hover:bg-white/[0.1]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {en ? "Copy Prompt" : "复制提示词"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const p = en ? preview.promptEn : preview.promptZh;
                      setPreview(null);
                      router.push(`/generate?prompt=${encodeURIComponent(p)}`);
                    }}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold hover:brightness-110"
                    style={{ background: "var(--grad)", color: "var(--onAcc)" }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {en ? "Use in Studio" : "带入工作台"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </UltraShell>
  );
}
