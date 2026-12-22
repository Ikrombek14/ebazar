"use client";
import type { ShopProduct } from "@/lib/shop-data";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

/** Yon tomonga suriladigan bir qator karta. products = null: yuklanmoqda; bo'sh ro'yxat: hech narsa chizilmaydi. */
export function ProductRow({ title, products }: { title: string; products: ShopProduct[] | null }) {
  if (products?.length === 0) return null;
  const cell = "flex w-[10.5rem] shrink-0 snap-start sm:w-[12.5rem]";
  return (
    <section aria-label={title}>
      <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] md:text-xl">{title}</h2>
      <div className="-mx-4 mt-3 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-color:var(--input)_transparent] [scrollbar-width:thin] sm:gap-3.5 md:mx-0 md:scroll-px-1 md:px-1">
        {products
          ? products.map((p) => (
              <div key={p.id} className={cell}>
                <ProductCard product={p} />
              </div>
            ))
          : Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={cell}>
                <div className="w-full">
                  <ProductCardSkeleton />
                </div>
              </div>
            ))}
      </div>
    </section>
  );
}
