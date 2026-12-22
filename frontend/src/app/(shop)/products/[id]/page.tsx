// EGASI: Ibrohim — ROADMAP.md, 5-vazifa
"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Star, Store } from "lucide-react";
import { AddToCart } from "@/components/shop/AddToCart";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, useT } from "@/lib/i18n";
import { getProduct, imageUrl, type ShopProduct } from "@/lib/shop-data";
import { useCatalogText } from "@/components/shop/use-catalog-text";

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
  const tx = useCatalogText();
  const [loaded, setLoaded] = useState<{ id: string; product: ShopProduct | null }>();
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
        {product ? <Gallery key={product.id} product={product} /> : <Skeleton className="aspect-square rounded-3xl" />}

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
              {tx.cat(product.category.id, product.category.name)}
            </Link>
            <h1 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance md:text-[2rem]">
              {tx.title(product.id, product.title)}
            </h1>

            {product.rating ? (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground" aria-label={`${t.rating}: ${product.rating}`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    aria-hidden="true"
                    className={`size-4 ${n <= Math.round(product.rating ?? 0) ? "fill-mustard text-mustard" : "text-border"}`}
                  />
                ))}
                <span className="price ml-1 font-medium text-foreground">{product.rating.toFixed(1)}</span>
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
              <p className="price font-heading text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">{formatPrice(product.price, t)}</p>
              {product.oldPrice ? (
                <p className="price pb-1 text-muted-foreground line-through">{formatPrice(product.oldPrice, t)}</p>
              ) : null}
              {product.discount ? (
                <span className="price mb-1.5 rounded-md bg-mustard px-2 py-0.5 text-sm font-bold text-[#2a1d00]">−{product.discount}%</span>
              ) : null}
            </div>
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
                <FavoriteButton id={product.id} title={tx.title(product.id, product.title)} className="size-12 shrink-0 rounded-xl ring-1 ring-border" />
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
                <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-muted-foreground">{tx.desc(product.id, product.description)}</p>
              </section>
            )}
            <div className="h-20 md:hidden" />
          </div>
        )}
      </div>
    </div>
  );
}

/** Asosiy rasm + kichik rasmlar. Rasm almashganda yumshoq o'tadi. */
function Gallery({ product }: { product: ShopProduct }) {
  const { t } = useT();
  const tx = useCatalogText();
  const images = product.images?.length ? product.images : [product.image];
  const [active, setActive] = useState(0);
  const src = images[Math.min(active, images.length - 1)];

  return (
    <div className="md:sticky md:top-28 md:self-start">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-card ring-1 ring-border/70">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={src}
            src={imageUrl(src)}
            alt={tx.title(product.id, product.title)}
            width={600}
            height={600}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-0 size-full object-contain p-6"
          />
        </AnimatePresence>
        {product.discount ? (
          <span className="price absolute top-4 left-4 rounded-lg bg-mustard px-2 py-1 text-sm font-bold text-[#2a1d00]">−{product.discount}%</span>
        ) : null}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setActive(i)}
              aria-label={t.photoN(i + 1)}
              aria-current={i === active}
              className={`relative size-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-card ring-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${i === active ? "ring-2 ring-primary" : "ring-border/70 hover:ring-foreground/30"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tashqi rasm */}
              <img src={imageUrl(img)} alt="" width={72} height={72} loading="lazy" className="size-full object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
