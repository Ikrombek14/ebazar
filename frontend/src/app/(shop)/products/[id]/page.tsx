// EGASI: Ibrohim — ROADMAP.md, 5-vazifa
"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, Store } from "lucide-react";
import { AddToCart } from "@/components/shop/AddToCart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, useT } from "@/lib/i18n";
import { getProduct, imageUrl } from "@/lib/shop-data";
import type { Product } from "@/lib/types";

export default function Page() {
  return (
    <Suspense>
      <ProductView />
    </Suspense>
  );
}

function ProductView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useT();
  const [loaded, setLoaded] = useState<{ id: string; product: Product | null }>();
  // undefined = yuklanmoqda, null = topilmadi
  const product = loaded?.id === id ? loaded.product : undefined;

  useEffect(() => {
    let alive = true;
    getProduct(id).then((p) => alive && setLoaded({ id, product: p }));
    return () => {
      alive = false;
    };
  }, [id]);

  if (product === null) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <p className="font-heading text-2xl font-semibold">{t.notFound}</p>
        <Button asChild className="mt-6">
          <Link href="/">{t.goHome}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
        className="mb-4 inline-flex h-10 items-center gap-2 rounded-xl pr-3 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.back}
      </button>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="aspect-square overflow-hidden rounded-3xl bg-card">
          {product ? (
            // eslint-disable-next-line @next/next/no-img-element -- rasm API yoki tashqi manzildan keladi
            <img src={imageUrl(product.image)} alt={product.title} width={600} height={600} className="size-full object-cover" />
          ) : (
            <Skeleton className="size-full rounded-none" />
          )}
        </div>

        {!product ? (
          <div className="space-y-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : (
          <div className="flex flex-col">
            <Link
              href={`/?category=${product.category.id}#katalog`}
              className="w-fit text-sm font-medium text-brand-text hover:underline"
            >
              {product.category.name}
            </Link>
            <h1 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance md:text-[2rem]">
              {product.title}
            </h1>

            <p className="price mt-5 font-heading text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">
              {formatPrice(product.price, t)}
            </p>
            <p className={`mt-2 text-sm ${product.stock > 0 && product.stock <= 5 ? "font-medium text-brand-text" : "text-muted-foreground"}`}>
              {product.stock <= 0 ? t.outOfStock : product.stock <= 5 ? t.leftInStock(product.stock) : t.inStock(product.stock)}
            </p>

            {/* Telefonda tugma pastki menyu ustida doim ko'rinib turadi */}
            <div className="fixed inset-x-0 bottom-16 z-30 border-t bg-background/95 p-3 backdrop-blur-md md:static md:mt-6 md:border-0 md:bg-transparent md:p-0">
              <div className="flex items-center gap-3">
                <p className="price shrink-0 font-bold md:hidden">{formatPrice(product.price, t)}</p>
                <div className="flex-1 md:max-w-sm">
                  <AddToCart product={product} size="lg" />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-card p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-muted">
                <Store className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{t.seller}</p>
                <p className="font-medium">{product.seller.name}</p>
              </div>
            </div>

            {product.description && (
              <section className="mt-8">
                <h2 className="text-lg font-semibold">{t.description}</h2>
                <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-muted-foreground">{product.description}</p>
              </section>
            )}
            <div className="h-20 md:hidden" />
          </div>
        )}
      </div>
    </div>
  );
}
