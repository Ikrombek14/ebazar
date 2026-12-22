"use client";
import Link from "next/link";
import { ViewTransition } from "react";
import { Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, useT } from "@/lib/i18n";
import { imageUrl, type ShopProduct } from "@/lib/shop-data";
import { AddToCart } from "./AddToCart";
import { FavoriteButton } from "./FavoriteButton";
import { useCatalogText } from "./use-catalog-text";
import { useMorphSource } from "./use-morph";

/**
 * Tartib: rasm → narx → nom → reyting/sotuvchi → "Savatga". Narx birinchi o'qiladi.
 * Chegirma, eski narx va reyting faqat ma'lumotda bo'lsa chiqadi (API.md da majburiy emas).
 */
export function ProductCard({ product, priority = false }: { product: ShopProduct; priority?: boolean }) {
  const { t } = useT();
  const tx = useCatalogText();
  const title = tx.title(product.id, product.title);
  const [morph, startMorph] = useMorphSource(product);
  const low = product.stock > 0 && product.stock <= 5;
  const out = product.stock <= 0;

  return (
    <article className="group relative flex w-full flex-col rounded-[1.1rem] bg-card p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-1 ring-border/70 transition-[box-shadow,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgb(0_0_0/0.25)]">
      <ViewTransition name={morph} share="morph" default="none">
      <Link
        href={`/products/${product.id}`}
        onClick={startMorph}
        className="relative block aspect-square overflow-hidden rounded-xl bg-muted/60 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        tabIndex={-1}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rasm API yoki tashqi manzildan keladi */}
        <img
          src={imageUrl(product.image)}
          alt={title}
          width={300}
          height={300}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={`size-full object-contain p-3 transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.06] ${out ? "opacity-50 grayscale" : ""}`}
        />
        {product.discount ? (
          <span className="price absolute bottom-2 left-2 rounded-md bg-mustard px-1.5 py-0.5 text-[0.78rem] font-bold text-[#2a1d00]">
            −{product.discount}%
          </span>
        ) : null}
      </Link>
      </ViewTransition>

      {/* yurakcha havola ichida emas: tugma ichma-ich bo'lsa, bosish sahifani ochib yuboradi */}
      <FavoriteButton id={product.id} title={title} className="absolute top-3.5 right-3.5 z-10" />

      <div className="mt-2.5 flex flex-1 flex-col gap-0.5 px-1">
        <p className="price text-[1.1rem] leading-tight font-bold">{formatPrice(product.price, t)}</p>
        {product.oldPrice ? (
          <p className="price text-[0.78rem] text-muted-foreground line-through">{formatPrice(product.oldPrice, t)}</p>
        ) : null}
        <Link
          href={`/products/${product.id}`}
          onClick={startMorph}
          className="mt-1 line-clamp-2 text-[0.9rem] leading-snug outline-none after:absolute after:inset-0 after:rounded-[1.1rem] after:content-[''] hover:text-brand-text focus-visible:underline"
        >
          {title}
        </Link>
        <div className="mt-auto flex items-center gap-2 pt-1.5 text-[0.78rem] text-muted-foreground">
          {product.rating ? (
            <span className="inline-flex items-center gap-1" aria-label={`${t.rating}: ${product.rating}`}>
              <Star className="size-3.5 fill-mustard text-mustard" aria-hidden="true" />
              <span className="price font-medium text-foreground/80">{product.rating.toFixed(1)}</span>
            </span>
          ) : null}
          <span className="truncate">{product.seller.name}</span>
        </div>
        {low && <p className="text-[0.78rem] font-medium text-brand-text">{t.leftInStock(product.stock)}</p>}
      </div>

      {/* relative + z: butun kartani qoplagan havola ustida bosiladi */}
      <div className="relative z-10 mt-2.5">
        <AddToCart product={product} />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-[1.1rem] bg-card p-2 ring-1 ring-border/70" aria-hidden="true">
      <Skeleton className="aspect-square rounded-xl" />
      <Skeleton className="mt-3 h-5 w-2/3" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-1.5 h-3.5 w-1/2" />
      <Skeleton className="mt-3 h-10 rounded-xl" />
    </div>
  );
}

export const gridClass = "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";
