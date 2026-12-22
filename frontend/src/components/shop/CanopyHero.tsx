"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { formatPrice, useT } from "@/lib/i18n";
import { imageUrl, type ShopProduct } from "@/lib/shop-data";
import { useCatalogText } from "./use-catalog-text";

const SIGN_SHADOW =
  "1px 1px 0 #c3121f, 2px 2px 0 #b10f1b, 3px 3px 0 #a00d18, 4px 4px 0 #8f0b15, 5px 5px 0 #7d0912, 7px 10px 18px rgb(0 0 0 / 0.55)";

/**
 * Do'kon peshtoqi: xantal ramka, qora panjarali shift, hajmli qizil harflar.
 * Qizil so'z har 2.6 soniyada harfma-harf aylanib almashadi; o'ngda kun chegirmasi va taymer.
 */
export function CanopyHero({ products, categoryCount }: { products: ShopProduct[] | null; categoryCount: number }) {
  const { t } = useT();
  const top = products?.reduce<ShopProduct | null>((best, p) => ((p.discount ?? 0) > (best?.discount ?? 0) ? p : best), null);

  return (
    <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="rounded-[1.4rem] bg-mustard p-2 shadow-[inset_0_-3px_0_rgb(0_0_0/0.12)] md:p-2.5">
        <div className="relative isolate h-full overflow-hidden rounded-2xl bg-louvre text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-90"
            style={{
              backgroundImage:
                "repeating-linear-gradient(172deg, transparent 0 15px, rgb(255 255 255 / 0.06) 15px 17px, transparent 17px 21px, rgb(0 0 0 / 0.35) 21px 24px)",
            }}
          />
          <LightStrips />

          <div className="flex h-full flex-col justify-center px-6 py-8 md:px-10 md:py-11">
            <p className="text-[1.05rem] font-medium text-white/80 md:text-xl">{t.heroLead}</p>
            <h1 className="mt-1 min-h-[1.15em] font-heading text-[clamp(1.75rem,8.4vw,2.6rem)] leading-[1.1] font-extrabold tracking-[-0.035em] md:text-[3.9rem]">
              <RotatingWord words={t.heroWords} />
            </h1>
            <p className="mt-4 max-w-md text-[1rem] text-pretty text-white/70">
              {products ? t.heroSub(products.length, categoryCount) : t.heroText}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild className="h-12 rounded-xl px-6 text-base font-semibold shadow-[0_6px_18px_-6px_rgb(227_32_47/0.8)]">
                <a href="#katalog">{t.heroCta}</a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[auto_1fr]">
        <Countdown />
        <TopDeal product={top ?? null} />
      </div>
    </section>
  );
}

/** Sahifa ochilganda bir marta "yonadigan" chiroqlar — o'ng tomonda, matn ustidan o'tmaydi. */
function LightStrips() {
  const strips = [
    { top: "12%", left: "52%", w: "40%" },
    { top: "34%", left: "64%", w: "32%" },
    { top: "86%", left: "48%", w: "46%" },
  ];
  return strips.map((s, i) => (
    <motion.span
      key={i}
      aria-hidden="true"
      className="absolute -z-10 h-[3px] -rotate-[8deg] rounded-full bg-white/85 shadow-[0_0_18px_4px_rgb(255_255_255/0.25)]"
      style={{ top: s.top, left: s.left, width: s.w }}
      initial={{ opacity: 0, scaleX: 0.2 }}
      animate={{ opacity: [0, 1, 0.75, 1], scaleX: 1 }}
      transition={{ delay: 0.15 + i * 0.12, duration: 0.9, ease: [0.2, 0, 0, 1] }}
    />
  ));
}

/** Harflar pastdan "ag'darilib" chiqadi, eskisi yuqoriga ketadi. Kamroq harakat tanlanganda — oddiy almashinuv. */
function RotatingWord({ words }: { words: readonly string[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const word = words[i % words.length];

  // "kamroq harakat" yoqilgan bo'lsa so'z almashmaydi (avtomatik yangilanadigan kontent to'xtatiladi)
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((n) => n + 1), 2600);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <span className="relative inline-block text-[#ff2a3a] [perspective:600px]" style={{ textShadow: SIGN_SHADOW }}>
      {/* ekran o'quvchi so'zlar ro'yxatini bir marta o'qiydi, har 2.6 soniyada emas */}
      <span className="sr-only">{words.join(", ")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={word} aria-hidden="true" className="inline-block whitespace-nowrap" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          {Array.from(word).map((ch, k) => (
            <motion.span
              key={k}
              className="inline-block origin-bottom"
              initial={reduce ? { opacity: 0 } : { rotateX: -90, y: "0.35em", opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { rotateX: 0, y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { rotateX: 90, y: "-0.3em", opacity: 0 }}
              transition={{ delay: reduce ? 0 : k * 0.035, duration: 0.42, ease: [0.2, 0, 0, 1] }}
            >
              {ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Yarim tungacha qolgan vaqt. Serverda "--" chiziladi, soniyalar faqat brauzerda yuradi (gidratatsiya mos keladi). */
function Countdown() {
  const { t } = useT();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      setLeft(Math.floor((end.getTime() - now.getTime()) / 1000));
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const parts =
    left === null ? ["--", "--", "--"] : [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));

  return (
    <div className="flex flex-col justify-between gap-4 rounded-[1.4rem] bg-mustard p-5 text-[#2a1d00] shadow-[inset_0_-3px_0_rgb(0_0_0/0.12)]">
      <p className="text-[0.95rem] font-semibold">{t.dealEnds}</p>
      <p className="price flex items-center font-heading text-[2.6rem] leading-none font-extrabold tracking-[-0.03em]" role="timer" aria-live="off">
        {parts.map((p, k) => (
          <span key={k} className="flex items-center">
            {k > 0 && <span className="mx-1 pb-1 opacity-50">:</span>}
            {Array.from(p).map((d, j) => (
              <Digit key={j} d={d} />
            ))}
          </span>
        ))}
      </p>
    </div>
  );
}

function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-grid h-[1.05em] w-[0.72em] overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={d}
          className="col-start-1 row-start-1 text-center"
          initial={{ y: "-100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function TopDeal({ product }: { product: ShopProduct | null }) {
  const { t } = useT();
  const tx = useCatalogText();
  if (!product) return <div className="min-h-36 animate-pulse rounded-[1.4rem] bg-card ring-1 ring-border/70" />;
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex items-center gap-4 rounded-[1.4rem] bg-card p-4 ring-1 ring-border/70 transition-shadow outline-none hover:shadow-[0_14px_30px_-16px_rgb(0_0_0/0.3)] focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted/70">
        {/* eslint-disable-next-line @next/next/no-img-element -- tashqi rasm */}
        <img
          src={imageUrl(product.image)}
          alt=""
          width={112}
          height={112}
          className="size-full object-contain p-2 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
        />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.82rem] font-semibold text-success">{t.topDeal}</span>
        <span className="mt-0.5 line-clamp-2 text-[0.95rem] leading-snug">{tx.title(product.id, product.title)}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="price text-lg font-bold">{formatPrice(product.price, t)}</span>
          <span className="price rounded-md bg-mustard px-1.5 py-0.5 text-[0.78rem] font-bold text-[#2a1d00]">−{product.discount}%</span>
        </span>
      </span>
    </Link>
  );
}
