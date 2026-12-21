// EGASI: Ibrohim — ROADMAP.md, 4-vazifa
"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SearchX } from "lucide-react";
import { CanopyHero } from "@/components/shop/CanopyHero";
import { ProductCard, ProductCardSkeleton, gridClass } from "@/components/shop/ProductCard";
import { useCategories } from "@/components/shop/use-categories";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { getProducts } from "@/lib/shop-data";
import type { Product } from "@/lib/types";

export default function Page() {
  return (
    <Suspense>
      <Home />
    </Suspense>
  );
}

function Home() {
  const { t } = useT();
  const params = useSearchParams();
  const category = params.get("category");
  const search = params.get("search");
  const cats = useCategories();
  const [attempt, setAttempt] = useState(0);
  const key = `${category}|${search}|${attempt}`;
  // Natija qaysi so'rovga tegishli ekanini eslab qolamiz: kalit mos kelmasa, hali yuklanmoqda.
  const [result, setResult] = useState<{ key: string; products: Product[] | null; error: boolean }>();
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
  const heading = search ? t.resultsFor(search) : (activeCat?.name ?? t.catalog);

  return (
    <div className="space-y-8 md:space-y-10">
      {!filtered && <CanopyHero count={products?.length ?? null} />}

      <section id="katalog" className="scroll-mt-32 space-y-5">
        <nav aria-label={t.catalog} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Chip href={search ? `/?search=${encodeURIComponent(search)}#katalog` : "/#katalog"} active={!category}>
            {t.allCategories}
          </Chip>
          {cats.map((c) => {
            const qs = new URLSearchParams({ category: String(c.id) });
            if (search) qs.set("search", search);
            return (
              <Chip key={c.id} href={`/?${qs}#katalog`} active={String(c.id) === category}>
                {c.name}
              </Chip>
            );
          })}
        </nav>

        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] md:text-2xl">{heading}</h2>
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
          <div className={gridClass}>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 5} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`flex h-10 shrink-0 items-center rounded-full border px-4 text-[0.92rem] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 ${
        active ? "border-foreground bg-foreground text-background" : "bg-card hover:border-foreground/40"
      }`}
    >
      {children}
    </Link>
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
