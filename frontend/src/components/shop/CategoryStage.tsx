"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { useT } from "@/lib/i18n";
import { imageUrl, type ShopProduct } from "@/lib/shop-data";

// Atlas matolari ranglari. Fon har doim to'q: ustidagi oq matn kontrasti 7:1 dan yuqori.
const FABRICS = [
  { bg: "#7d1128", a: "#e2a72e", b: "#f6e7c6", c: "#d8485c" }, // anor
  { bg: "#0f4760", a: "#f0b94a", b: "#e8f1ee", c: "#3f9ab8" }, // feruza-ko'k
  { bg: "#0d5140", a: "#f2c14e", b: "#eef3dc", c: "#3aa27c" }, // zumrad
  { bg: "#46245f", a: "#ef8fa4", b: "#f6e3ee", c: "#8d5cb6" }, // binafsha
  { bg: "#6b3410", a: "#f2b43c", b: "#f8ead0", c: "#cf7030" }, // za'faron
];
const EASE = [0.2, 0, 0, 1] as const;

/**
 * Toifa peshtoqi: atlas matodan soyabon yuqoridan ochiladi, nomi harfma-harf chiqadi,
 * mahsulotlar peshtaxtaga qo'yilgandek joylashadi. Har toifaning o'z matosi bor.
 */
export function CategoryStage({ id, name, count, products }: { id: number; name: string; count: number | null; products: ShopProduct[] | null }) {
  const { t } = useT();
  const f = FABRICS[id % FABRICS.length];
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  const picks = products?.filter((p) => p.stock > 0).slice(0, 3) ?? [];

  return (
    <motion.div
      key={id}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      transition={{ duration: 0.55, ease: EASE }}
      className="awning relative isolate flex min-h-[9.5rem] items-center justify-between gap-4 overflow-hidden rounded-t-[1.4rem] px-5 pt-5 pb-9 text-white md:min-h-[13rem] md:px-10 md:pb-11"
      style={{ backgroundColor: f.bg }}
    >
      <Ikat {...f} />
      <div className="@container min-w-0 flex-1">
        {/* eng uzun so'z bo'sh joyga sig'adigan o'lcham: ruscha uzun nomlar ham rasmlar ustiga chiqmaydi */}
        <h2
          className="font-heading leading-[1.1] font-extrabold tracking-[-0.03em]"
          style={{ fontSize: `clamp(0.9rem, ${(100 / (longest * 0.92)).toFixed(1)}cqw, 3rem)` }}
        >
          <span className="sr-only">{name}</span>
          <span aria-hidden="true">
            {name.split(" ").map((word, w, words) => {
              const before = words.slice(0, w).join(" ").length;
              return (
                <span key={w} className="inline-block whitespace-nowrap">
                  {Array.from(word).map((ch, k) => (
                    <motion.span
                      key={k}
                      className="inline-block"
                      initial={{ y: "0.5em", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.16 + (before + k) * 0.018, duration: 0.4, ease: EASE }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                  {w < words.length - 1 && "\u00a0"}
                </span>
              );
            })}
          </span>
        </h2>
        <p className="price mt-2 min-h-6 text-[0.95rem] text-white/85" role="status">
          {count !== null && t.productsCount(count)}
        </p>
      </div>

      <div className="flex shrink-0" aria-hidden="true">
        {picks.map((p, i) => (
          <motion.span
            key={p.id}
            initial={{ y: -40, opacity: 0, rotate: 0 }}
            animate={{ y: 0, opacity: 1, rotate: (i - 1) * 5 }}
            transition={{ delay: 0.2 + i * 0.07, type: "spring", duration: 0.6, bounce: 0.3 }}
            className={`grid size-[4.6rem] place-items-center rounded-2xl bg-white p-2 shadow-[0_16px_28px_-12px_rgb(0_0_0/0.6)] sm:size-28 md:size-36 ${i ? "-ml-4 max-sm:hidden" : ""}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- tashqi rasm */}
            <img src={imageUrl(p.image)} alt="" width={144} height={144} className="size-full object-contain" />
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

/** Atlas naqshi. Chetlarining "patlanishi" (abr) — siljitish filtri: haqiqiy matoda ip bo'yalganda shunday chiqadi. */
function Ikat({ a, b, c }: { a: string; b: string; c: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lozenge = (r: number) => `M60 ${80 - r * 1.35} L${60 + r} 80 L60 ${80 + r * 1.35} L${60 - r} 80 Z`;
  return (
    <svg aria-hidden="true" className="absolute inset-0 -z-10 size-full [mask-image:linear-gradient(90deg,rgb(0_0_0/0.12)_15%,#000_75%)]">
      <defs>
        <filter id={`f${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.16 0.012" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id={`p${id}`} width="120" height="160" patternUnits="userSpaceOnUse">
          <path d={lozenge(56)} fill={c} />
          <path d={lozenge(42)} fill={a} />
          <path d={lozenge(28)} fill={b} />
          <path d={lozenge(15)} fill={c} />
          <path d="M0 -26 L14 0 L0 26 L-14 0Z M120 -26 L134 0 L120 26 L106 0Z M0 134 L14 160 L0 186 L-14 160Z M120 134 L134 160 L120 186 L106 160Z" fill={a} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p${id})`} filter={`url(#f${id})`} opacity="0.8" />
    </svg>
  );
}
