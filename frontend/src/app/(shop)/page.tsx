// EGASI: Ibrohim — ROADMAP.md, 4-vazifa
"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, SearchX } from "lucide-react";
import { CanopyHero } from "@/components/shop/CanopyHero";
import { CategoryRail } from "@/components/shop/CategoryRail";
import { CategoryStage } from "@/components/shop/CategoryStage";
import { FilterBar } from "@/components/shop/FilterBar";
import { applyFilters, countActive, filtersToQuery, NO_FILTERS, parseFilters, type Filters } from "@/components/shop/filters";
import { ProductCard, ProductCardSkeleton, gridClass } from "@/components/shop/ProductCard";
import { ProductRow } from "@/components/shop/ProductRow";
import { PromoCarousel } from "@/components/shop/PromoCarousel";
import { useCategories } from "@/components/shop/use-categories";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { getProducts, type ShopProduct } from "@/lib/shop-data";
import { useCatalogText } from "@/components/shop/use-catalog-text";
import { toggleSavedSearch, useIsSavedSearch, useRecent } from "@/components/shop/use-history";

const PAGE = 30; // bir yo'la 30 ta karta: 194 tasini birdan chizish sekin

export default function Page() {
  return (
    <Suspense>
      <Home />
    </Suspense>
  );
}

function Home() {
  const { t } = useT();
  const tx = useCatalogText();
  const params = useSearchParams();
  const category = params.get("category");
  const search = params.get("search");
  const cats = useCategories();
  const [attempt, setAttempt] = useState(0);
  const key = `${category}|${search}|${attempt}`;
  // Natija qaysi so'rovga tegishli ekanini eslab qolamiz: kalit mos kelmasa, hali yuklanmoqda.
  const [result, setResult] = useState<{ key: string; products: ShopProduct[] | null; error: boolean }>();
  const query = params.toString();
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
  // filtr o'zgarsa, ro'yxat yana birinchi 30 tadan boshlanadi
  const moreKey = `${key}|${query}`;
  const [more, setMore] = useState({ key: moreKey, n: PAGE });
  const visible = more.key === moreKey ? more.n : PAGE;
  const all = result?.key === key ? result.products : null; // filtrsiz: bosh sahifa bloklari va filtr variantlari uchun
  const products = useMemo(() => all && applyFilters(all, filters), [all, filters]);
  const error = result?.key === key && result.error;

  useEffect(() => {
    let alive = true;
    getProducts({ category, search })
      .then((p) => alive && setResult({ key, products: p, error: false }))
      .catch(() => alive && setResult({ key, products: null, error: true }));
    return () => {
      alive = false;
    };
  }, [category, search, key]);

  // tarix yozuvi ko'paymaydi: "orqaga" har bir filtr bosishini qaytarmaydi
  // joriy holat URL'dan o'qiladi: ketma-ket tez bosilganda ekrandagi eski holat yangisini bekor qilmaydi
  const setFilters = (change: (now: Filters) => Filters) => {
    const now = window.location.search;
    const s = filtersToQuery(now, change(parseFilters(new URLSearchParams(now))));
    window.history.replaceState(null, "", `/${s ? `?${s}` : ""}`);
  };

  const recentIds = useRecent();
  const recent = all && recentIds.flatMap((id) => all.find((p) => p.id === id) ?? []);
  const filtered = Boolean(category || search);
  const activeCat = cats.find((c) => String(c.id) === category);
  const heading = search ? t.resultsFor(search) : (activeCat ? tx.cat(activeCat.id, activeCat.name) : t.catalog);

  return (
    <div className="space-y-6 md:space-y-8">
      {!filtered && (
        <>
          <CanopyHero products={all} categoryCount={cats.length} />
          {all && <PromoCarousel products={all} />}
          {recent && <ProductRow title={t.recent} products={recent} />}
        </>
      )}

      <section id="katalog" className="scroll-mt-32 space-y-5">
        <CategoryRail category={category} search={search} />

        {activeCat && !search ? (
          <CategoryStage key={activeCat.id} id={activeCat.id} name={heading} count={products?.length ?? null} products={all} />
        ) : (
        <div className="flex items-baseline justify-between gap-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={heading}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="font-heading text-xl font-semibold tracking-[-0.02em] md:text-2xl"
            >
              {heading}
            </motion.h2>
          </AnimatePresence>
          {products && (
            <span className="price shrink-0 text-sm text-muted-foreground" role="status">
              {t.productsCount(products.length)}
            </span>
          )}
        </div>
        )}

        {search && <SaveSearch q={search} />}
        {all && all.length > 0 && <FilterBar products={all} resultCount={products?.length ?? 0} filters={filters} onChange={setFilters} />}

        {error ? (
          <Empty title={t.loadError} action={<Button onClick={() => setAttempt((a) => a + 1)}>{t.retry}</Button>} />
        ) : !products ? (
          <div className={gridClass}>
            {Array.from({ length: 10 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 && countActive(filters) > 0 && all?.length ? (
          <Empty
            title={t.nothingFound}
            hint={t.filtersNoMatch}
            action={
              <Button variant="outline" className="h-11 rounded-xl px-5" onClick={() => setFilters((now) => ({ ...NO_FILTERS, sort: now.sort }))}>
                {t.clearFilters}
              </Button>
            }
          />
        ) : products.length === 0 ? (
          <Empty
            title={t.nothingFound}
            hint={t.nothingFoundHint}
            action={
              <Button asChild variant="outline">
                <Link href="/#katalog">{t.resetFilters}</Link>
              </Button>
            }
          />
        ) : (
          <>
            {/* toifa almashganda yangi to'r kartama-karta ko'tariladi (initial={false} qo'yilmaydi — aks holda animatsiya o'chadi) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={key}
                className={gridClass}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
              >
                <AnimatePresence mode="popLayout">
                {products.slice(0, visible).map((p, i) => {
                  const k = i % PAGE; // "yana ko'rsatish"da yangi qism ham ketma-ket chiqadi
                  return (
                    <motion.div
                      key={p.id}
                      // filtr va saralashda kartalar yangi joyiga suzib boradi; boshqa sabablarga (masalan, bannerlar yuklanishi) qimirlamaydi
                      layout="position"
                      layoutDependency={query}
                      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: k < 12 ? k * 0.03 : 0.36, duration: 0.4, ease: [0.2, 0, 0, 1], layout: { type: "spring", duration: 0.5, bounce: 0.12 } }}
                      className="flex"
                    >
                      <ProductCard product={p} priority={i < 5} />
                    </motion.div>
                  );
                })}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
            {visible < products.length && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <Button variant="outline" className="h-12 rounded-xl px-8 text-base font-semibold" onClick={() => setMore({ key: moreKey, n: visible + PAGE })}>
                  {t.showMore}
                </Button>
                <span className="price text-sm text-muted-foreground">{t.shownOf(visible, products.length)}</span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function SaveSearch({ q }: { q: string }) {
  const { t } = useT();
  const on = useIsSavedSearch(q);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggleSavedSearch(q)}
      className="-my-2 inline-flex min-h-10 items-center gap-2 rounded-lg pr-2 text-sm font-medium text-brand-text outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Bookmark className={`size-4 ${on ? "fill-current" : ""}`} aria-hidden="true" />
      {on ? t.searchSaved : t.saveSearch}
    </button>
  );
}

function Empty({ title, hint, action }: { title: string; hint?: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
      <SearchX className="size-9 text-muted-foreground" aria-hidden="true" />
      <p className="mt-4 text-lg font-semibold">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-5">{action}</div>
    </div>
  );
}
