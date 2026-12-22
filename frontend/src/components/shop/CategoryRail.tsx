"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useCategories } from "./use-categories";
import { useCatalogText } from "./use-catalog-text";

/**
 * Rasmli toifalar qatori. Tanlangan toifa ostidagi to'q fon bir plitkadan boshqasiga
 * "suzib" o'tadi (layoutId) — qaysi toifada turganingiz doim ko'rinadi.
 */
export function CategoryRail({ category, search }: { category: string | null; search: string | null }) {
  const { t } = useT();
  const tx = useCatalogText();
  const cats = useCategories();
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const href = (id: number | null) => {
    const qs = new URLSearchParams();
    if (id) qs.set("category", String(id));
    if (search) qs.set("search", search);
    const s = qs.toString();
    return `/${s ? `?${s}` : ""}#katalog`;
  };

  function measure() {
    const el = scroller.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }

  // tanlangan plitka ko'rinmay qolsa, o'rtaga suriladi
  // scrollIntoView ishlatilmaydi: u butun sahifani ham surib yuboradi
  useEffect(() => {
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !el) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [category, cats.length]);

  const items = [{ id: 0, name: t.allCategories, image: undefined as string | undefined }, ...cats];

  return (
    <div className="relative -mx-4 md:mx-0">
      <div
        ref={scroller}
        onScroll={measure}
        className="flex snap-x scroll-px-4 gap-2 overflow-x-auto scroll-smooth px-4 pt-1 pb-2 [scrollbar-width:none] md:scroll-px-0 md:px-0"
      >
        {cats.length === 0
          ? Array.from({ length: 10 }, (_, i) => <div key={i} className="h-[7.4rem] w-[5.9rem] shrink-0 animate-pulse rounded-2xl bg-muted" />)
          : items.map((c) => {
              const active = c.id ? String(c.id) === category : !category;
              return (
                <Link
                  key={c.id}
                  href={href(c.id || null)}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className="group/tile relative flex h-[7.4rem] w-[5.9rem] shrink-0 snap-start flex-col items-center rounded-2xl p-1.5 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {active ? (
                    <motion.span
                      layoutId="cat-active"
                      className="absolute inset-0 -z-0 rounded-2xl bg-louvre dark:bg-primary shadow-[0_8px_20px_-10px_rgb(0_0_0/0.6)]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-2xl bg-card ring-1 ring-border/70 transition-shadow group-hover/tile:shadow-[0_8px_18px_-12px_rgb(0_0_0/0.35)]" />
                  )}
                  <span
                    className={`relative grid size-[4.4rem] place-items-center overflow-hidden rounded-xl transition-transform duration-300 group-hover/tile:-translate-y-0.5 ${active ? "bg-white/8" : "bg-muted/70"}`}
                  >
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- tashqi rasm
                      <img src={c.image} alt="" width={88} height={88} loading="lazy" className="size-full object-contain p-1" />
                    ) : (
                      <AllIcon active={active} />
                    )}
                  </span>
                  <span
                    className={`relative mt-1.5 line-clamp-2 text-[0.74rem] leading-tight font-medium ${active ? "text-white" : "text-foreground/85"}`}
                  >
                    {tx.cat(c.id, c.name)}
                  </span>
                </Link>
              );
            })}
      </div>

      {/* kompyuterda o'q tugmalari */}
      {[
        { dir: -1, show: !edges.start, Icon: ChevronLeft, cls: "-left-2" },
        { dir: 1, show: !edges.end && cats.length > 0, Icon: ChevronRight, cls: "-right-2" },
      ].map(({ dir, show, Icon, cls }) => (
        <button
          key={dir}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scroller.current?.scrollBy({ left: dir * 480, behavior: "smooth" })}
          className={`absolute top-[42%] hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-card shadow-[0_4px_14px_rgb(0_0_0/0.18)] ring-1 ring-border transition-opacity md:grid ${cls} ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          <Icon className="size-5" />
        </button>
      ))}
    </div>
  );
}

/** "Hammasi" uchun: brend ranglaridagi 3x3 katakcha. */
function AllIcon({ active }: { active: boolean }) {
  const colors = ["bg-primary", "bg-mustard", "bg-primary", "bg-mustard", active ? "bg-white" : "bg-foreground", "bg-mustard", "bg-primary", "bg-mustard", "bg-primary"];
  return (
    <span className="grid size-9 grid-cols-3 gap-1" aria-hidden="true">
      {colors.map((c, i) => (
        <span key={i} className={`rounded-[3px] ${c}`} />
      ))}
    </span>
  );
}

