"use client";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, useT } from "@/lib/i18n";
import { imageUrl } from "@/lib/shop-data";
import type { Product } from "@/lib/types";
import { AddToCart } from "./AddToCart";

/** Tartib: rasm → narx → nom → sotuvchi → qoldiq → "Savatga". Narx birinchi o'qiladi. */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { t } = useT();
  const low = product.stock > 0 && product.stock <= 5;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        tabIndex={-1}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rasm API yoki tashqi manzildan keladi */}
        <img
          src={imageUrl(product.image)}
          alt={product.title}
          width={600}
          height={600}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={`size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.035] ${product.stock <= 0 ? "opacity-50 grayscale" : ""}`}
        />
      </Link>

      <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5">
        <p className="price text-[1.15rem] leading-tight font-bold">{formatPrice(product.price, t)}</p>
        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 text-[0.92rem] leading-snug outline-none hover:text-brand-text focus-visible:underline"
        >
          {product.title}
        </Link>
        <p className="truncate text-[0.8rem] text-muted-foreground">{product.seller.name}</p>
        {low && <p className="text-[0.8rem] font-medium text-brand-text">{t.leftInStock(product.stock)}</p>}
      </div>

      <div className="mt-3">
        <AddToCart product={product} />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden="true">
      <Skeleton className="aspect-square rounded-2xl" />
      <Skeleton className="mt-3 h-5 w-2/3" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-1.5 h-3.5 w-1/2" />
      <Skeleton className="mt-3 h-10 rounded-xl" />
    </div>
  );
}

export const gridClass = "grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5";
