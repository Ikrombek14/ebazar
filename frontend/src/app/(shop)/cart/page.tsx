// EGASI: Ibrohim — ROADMAP.md, 7-vazifa
"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { changeQuantity, removeFromCart, useCart } from "@/lib/cart";
import { formatPrice, useT } from "@/lib/i18n";
import { imageUrl } from "@/lib/shop-data";
import { RollingPrice } from "@/components/shop/RollingPrice";
import { useCatalogText } from "@/components/shop/use-catalog-text";

export default function Page() {
  const { t } = useT();
  const tx = useCatalogText();
  const { items, count, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-muted">
          <ShoppingBag className="size-7 text-muted-foreground" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold">{t.cartEmpty}</h1>
        <p className="mt-2 max-w-xs text-muted-foreground">{t.cartEmptyHint}</p>
        <Button asChild className="mt-6 h-11 rounded-xl px-6">
          <Link href="/#katalog">{t.heroCta}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
        {t.cartTitle} <span className="price text-muted-foreground">{count}</span>
      </h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ul className="min-w-0 divide-y rounded-2xl border bg-card">
          <AnimatePresence initial={false}>
            {items.map((i) => (
              <motion.li
                key={i.productId}
                layout
                exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
                className="flex gap-3 overflow-hidden p-3 sm:gap-4 sm:p-4"
              >
                <Link href={`/products/${i.productId}`} aria-label={tx.title(i.productId, i.title)} className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted md:size-24">
                  {/* eslint-disable-next-line @next/next/no-img-element -- rasm API yoki tashqi manzildan keladi */}
                  <img src={imageUrl(i.image)} alt="" loading="lazy" width={96} height={96} className="size-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <Link href={`/products/${i.productId}`} className="line-clamp-2 text-[0.95rem] hover:text-brand-text">
                      {tx.title(i.productId, i.title)}
                    </Link>
                    <p className="price shrink-0 font-bold"><RollingPrice value={i.price * i.quantity} /></p>
                  </div>
                  {i.quantity > 1 && <p className="price mt-0.5 text-xs text-muted-foreground">{i.quantity} × {formatPrice(i.price, t)}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex h-11 items-center rounded-xl border" role="group" aria-label={t.qty}>
                      <button type="button" onClick={() => changeQuantity(i.productId, -1)} aria-label={t.decrease} className="grid h-full w-11 place-items-center rounded-l-xl hover:bg-muted">
                        <Minus className="size-3.5" />
                      </button>
                      <span className="price w-8 text-center text-sm font-semibold">{i.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(i.productId, 1)}
                        disabled={i.quantity >= i.stock}
                        aria-label={t.increase}
                        className="grid h-full w-11 place-items-center rounded-r-xl hover:bg-muted disabled:opacity-35"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(i.productId)}
                      aria-label={`${t.remove}: ${tx.title(i.productId, i.title)}`}
                      className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                      <span className="hidden sm:inline">{t.remove}</span>
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <Summary count={count} total={total} />
      </div>
    </div>
  );
}

function Summary({ count, total }: { count: number; total: number }) {
  const { t } = useT();
  return (
    <aside className="rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{t.itemsCount(count)}</span>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <span className="text-lg font-semibold">{t.total}</span>
        <span className="price font-heading text-xl font-extrabold tracking-[-0.03em] sm:text-2xl"><RollingPrice value={total} /></span>
      </div>
      <Button asChild className="mt-5 h-12 w-full rounded-xl text-base font-semibold">
        <Link href="/checkout">{t.checkout}</Link>
      </Button>
    </aside>
  );
}
