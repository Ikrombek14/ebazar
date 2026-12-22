"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice, useT } from "@/lib/i18n";
import { imageUrl, type ShopProduct } from "@/lib/shop-data";
import { useCatalogText } from "./use-catalog-text";

const DURATION = 5500;
// Slayd ranglari faqat brend palitrasidan: qizil, xantal, peshtoq qorasi
const THEMES = [
  { bg: "bg-primary", text: "text-white", sub: "text-white/80", btn: "bg-white text-[#16161a]", slat: "rgb(255 255 255 / 0.10)" },
  { bg: "bg-mustard", text: "text-[#2a1d00]", sub: "text-[#2a1d00]/75", btn: "bg-[#16161a] text-white", slat: "rgb(0 0 0 / 0.07)" },
  { bg: "bg-louvre", text: "text-white", sub: "text-white/70", btn: "bg-primary text-white", slat: "rgb(255 255 255 / 0.07)" },
];

interface Slide {
  categoryId: number;
  category: string;
  discount: number;
  items: ShopProduct[];
}

/** Eng katta chegirmali toifalardan slaydlar yasaydi (har birida 3 ta mahsulot). */
function buildSlides(products: ShopProduct[]): Slide[] {
  const byCat = new Map<number, ShopProduct[]>();
  for (const p of products) {
    if (!p.discount || p.stock <= 0) continue;
    byCat.set(p.category.id, [...(byCat.get(p.category.id) ?? []), p]);
  }
  return [...byCat.values()]
    .filter((list) => list.length >= 3)
    .map((list) => {
      const items = [...list].sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0)).slice(0, 3);
      return { categoryId: items[0].category.id, category: items[0].category.name, discount: items[0].discount ?? 0, items };
    })
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 6);
}

/**
 * Aksiya karuseli: o'zi almashadi, sichqoncha ustida yoki fokusda to'xtaydi,
 * telefonda surib almashtiriladi. Pastdagi chiziqlar qancha vaqt qolganini ko'rsatadi.
 */
export function PromoCarousel({ products }: { products: ShopProduct[] }) {
  const { t } = useT();
  const tx = useCatalogText();
  const reduce = useReducedMotion();
  const slides = useMemo(() => buildSlides(products), [products]);
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  const go = (next: number, d = next > index ? 1 : -1) => setState([((next % n) + n) % n, d]);

  useEffect(() => {
    if (paused || n < 2 || reduce) return;
    const id = setTimeout(() => setState(([i]) => [(i + 1) % n, 1]), DURATION);
    return () => clearTimeout(id);
  }, [index, paused, n, reduce]);

  if (n === 0) return null;
  const s = slides[index];
  const theme = THEMES[index % THEMES.length];

  return (
    <section
      id="aksiya"
      aria-roledescription="carousel"
      aria-label={t.topDeal}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative isolate overflow-hidden rounded-[1.4rem] transition-colors duration-500 ${theme.bg}`}
    >
      {/* panjara naqshi: peshtoq bilan bir oila */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ backgroundImage: `repeating-linear-gradient(100deg, transparent 0 46px, ${theme.slat} 46px 50px)` }}
      />

      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={s.categoryId}
          custom={dir}
          drag={n > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(index + 1, 1);
            else if (info.offset.x > 60) go(index - 1, -1);
          }}
          initial={{ opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -60 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          className="grid min-h-[17rem] items-center gap-6 px-6 py-7 md:grid-cols-[1fr_auto] md:px-10"
          role="group"
          aria-roledescription="slide"
          aria-label={t.slideN(index + 1)}
        >
          <div className={theme.text}>
            <h2 className="max-w-[16ch] font-heading text-[1.7rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance md:text-[2.5rem]">
              {t.promoTitle(tx.cat(s.categoryId, s.category), s.discount)}
            </h2>
            <p className={`mt-2 text-[0.98rem] ${theme.sub}`}>{t.promoText}</p>
            <Link
              href={`/?category=${s.categoryId}#katalog`}
              className={`mt-5 inline-flex h-11 items-center rounded-xl px-5 font-semibold shadow-[0_6px_16px_-8px_rgb(0_0_0/0.5)] transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-white/60 active:translate-y-0 ${theme.btn}`}
            >
              {t.promoCta}
            </Link>
          </div>

          {/* yelpig'ich kabi ochiladigan 3 ta karta */}
          <div className="flex justify-center pb-8 md:justify-end md:pr-2 md:pb-6">
            {s.items.map((p, k) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 40, rotate: 0 }}
                animate={{ opacity: 1, y: k === 1 ? -6 : 4, rotate: (k - 1) * 5 }}
                transition={{ delay: 0.08 + k * 0.07, type: "spring", stiffness: 260, damping: 22 }}
                className="-mx-2 first:ml-0 last:mr-0 md:-mx-1.5"
                style={{ zIndex: k === 1 ? 2 : 1 }}
              >
                <Link
                  href={`/products/${p.id}`}
                  draggable={false}
                  className="block w-[6.9rem] rounded-xl bg-white p-1.5 text-[#16161a] shadow-[0_14px_28px_-12px_rgb(0_0_0/0.55)] transition-transform outline-none hover:-translate-y-1.5 focus-visible:ring-3 focus-visible:ring-white/70 sm:w-[9rem]"
                >
                  <span className="block aspect-square overflow-hidden rounded-lg bg-[#f1f1f3]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- tashqi rasm */}
                    <img src={imageUrl(p.image)} alt={tx.title(p.id, p.title)} width={144} height={144} draggable={false} className="size-full object-contain p-1.5" />
                  </span>
                  <span className="price mt-1.5 block truncate px-0.5 text-[0.8rem] font-bold sm:text-[0.88rem]">{formatPrice(p.price, t)}</span>
                  <span className="price block px-0.5 pb-0.5 text-[0.74rem] font-semibold text-[#c8102e]">−{p.discount}%</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {n > 1 && (
        <div className={`absolute right-4 bottom-4 flex items-center gap-3 md:right-6 ${theme.text}`}>
          <div className="flex gap-1.5" role="tablist" aria-label={t.topDeal}>
            {slides.map((sl, k) => (
              <button
                key={sl.categoryId}
                type="button"
                role="tab"
                aria-selected={k === index}
                aria-label={t.slideN(k + 1)}
                onClick={() => go(k)}
                className="relative h-1.5 w-6 overflow-hidden rounded-full bg-current/25 outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                {k === index && (
                  <motion.span
                    key={`${index}-${paused}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-current"
                    initial={{ width: paused || reduce ? "100%" : "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: paused || reduce ? 0 : DURATION / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>
          <div className="hidden gap-1.5 sm:flex">
            <ArrowBtn label={t.prevSlide} onClick={() => go(index - 1, -1)}>
              <ChevronLeft className="size-5" />
            </ArrowBtn>
            <ArrowBtn label={t.nextSlide} onClick={() => go(index + 1, 1)}>
              <ChevronRight className="size-5" />
            </ArrowBtn>
          </div>
        </div>
      )}
    </section>
  );
}

function ArrowBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full bg-current/12 backdrop-blur-sm transition-colors outline-none hover:bg-current/22 focus-visible:ring-2 focus-visible:ring-current [&>svg]:text-current"
    >
      {children}
    </button>
  );
}
