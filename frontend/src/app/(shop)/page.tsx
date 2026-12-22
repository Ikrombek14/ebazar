// EGASI: Ibrohim — ROADMAP.md, 4-vazifa
"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SearchX } from "lucide-react";
import { CanopyHero } from "@/components/shop/CanopyHero";
import { CategoryRail } from "@/components/shop/CategoryRail";
import { ProductCard, ProductCardSkeleton, gridClass } from "@/components/shop/ProductCard";
import { PromoCarousel } from "@/components/shop/PromoCarousel";
import { useCategories } from "@/components/shop/use-categories";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { getProducts, type ShopProduct } from "@/lib/shop-data";
import { useCatalogText } from "@/components/shop/use-catalog-text";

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
  const [more, setMore] = useState({ key, n: PAGE });
  const visible = more.key === key ? more.n : PAGE;
  const products = result?.key === key ? result.products : null;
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

  const filtered = Boolean(category || search);
  const activeCat = cats.find((c) => String(c.id) === category);
  const heading = search ? t.resultsFor(search) : (activeCat ? tx.cat(activeCat.id, activeCat.name) : t.catalog);

  return (
    <div className="space-y-6 md:space-y-8">
      {!filtered && (
        <>
          <CanopyHero products={products} categoryCount={cats.length} />
          {products && <PromoCarousel products={products} />}
        </>
      )}

      <section id="katalog" className="scroll-mt-32 space-y-5">
        <CategoryRail category={category} search={search} />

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
          {products && <span className="price shrink-0 text-sm text-muted-foreground">{t.productsCount(products.length)}</span>}
        </div>

        {error ? (
          <Empty title={t.loadError} action={<Button onClick={() => setAttempt((a) => a + 1)}>{t.retry}</Button>} />
        ) : !products ? (
          <div className={gridClass}>
            {Array.from({ length: 10 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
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
                {products.slice(0, visible).map((p, i) => {
                  const k = i % PAGE; // "yana ko'rsatish"da yangi qism ham ketma-ket chiqadi
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: k < 12 ? k * 0.03 : 0.36, duration: 0.4, ease: [0.2, 0, 0, 1] }}
                      className="flex"
                    >
                      <ProductCard product={p} priority={i < 5} />
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
            {visible < products.length && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <Button variant="outline" className="h-12 rounded-xl px-8 text-base font-semibold" onClick={() => setMore({ key, n: visible + PAGE })}>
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
