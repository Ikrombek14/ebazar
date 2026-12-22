// EGASI: Ibrohim — xaridor qismi (saralangan mahsulotlar)
"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { ProductCard, ProductCardSkeleton, gridClass } from "@/components/shop/ProductCard";
import { useFavorites } from "@/components/shop/use-favorites";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { getProductsByIds, type ShopProduct } from "@/lib/shop-data";

const noop = () => () => {};

export default function Page() {
  const { t } = useT();
  const ids = useFavorites();
  // serverda localStorage yo'q: bo'sh holat bir lahza ko'rinib qolmasin
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const key = ids.join(",");
  const [loaded, setLoaded] = useState<{ key: string; products: ShopProduct[] }>();
  // id'lar o'zgarganda ham oldingi kartalar ko'rinib turadi, faqat birinchi yuklashda skelet
  const products = loaded?.products;
  const ready = loaded !== undefined;

  useEffect(() => {
    let alive = true;
    getProductsByIds(ids).then((p) => alive && setLoaded({ key, products: p }));
    return () => {
      alive = false;
    };
  }, [ids, key]);

  // olib tashlangan mahsulot darhol yo'qoladi, server javobini kutmaydi
  const shown = products?.filter((p) => ids.includes(p.id)) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{t.favorites}</h1>
        {ids.length > 0 && <span className="price text-sm text-muted-foreground">{t.productsCount(ids.length)}</span>}
      </div>

      {!hydrated ? (
        <div className={gridClass}>
          {Array.from({ length: 5 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : ids.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-20 text-center"
        >
          <motion.span
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
            className="grid size-16 place-items-center rounded-full bg-primary/10"
          >
            <Heart className="size-8 text-brand-text" />
          </motion.span>
          <p className="mt-5 text-lg font-semibold">{t.favEmpty}</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t.favEmptyHint}</p>
          <Button asChild className="mt-6 h-11 rounded-xl px-6">
            <Link href="/#katalog">{t.heroCta}</Link>
          </Button>
        </motion.div>
      ) : !ready ? (
        <div className={gridClass}>
          {ids.slice(0, 10).map((id) => (
            <ProductCardSkeleton key={id} />
          ))}
        </div>
      ) : (
        <motion.div layout className={gridClass}>
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.03 } }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className="flex"
              >
                <ProductCard product={p} priority={i < 5} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
