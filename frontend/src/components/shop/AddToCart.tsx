"use client";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addToCart, changeQuantity, removeFromCart, useCart } from "@/lib/cart";
import { useT } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { flyToCart } from "./fly-to-cart";
import { useCatalogText } from "./use-catalog-text";

const swap = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.16, ease: [0.2, 0, 0, 1] as const },
};

/** "Savatga" tugmasi. Qo'shilgandan keyin o'sha joyda son tanlagichga aylanadi. */
export function AddToCart({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const { t } = useT();
  const tx = useCatalogText();
  const { items } = useCart();
  const inCart = items.find((i) => i.productId === product.id);
  const h = size === "lg" ? "h-12 text-base" : "h-10";

  if (product.stock <= 0) {
    return (
      <Button variant="secondary" disabled className={`w-full rounded-xl ${h}`}>
        {t.outOfStock}
      </Button>
    );
  }

  return (
    <div className={`relative ${h}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {inCart ? (
          <motion.div
            key="stepper"
            {...swap}
            className={`flex w-full items-center justify-between rounded-xl border border-primary/40 bg-card ${h}`}
          >
            <button
              type="button"
              onClick={() => changeQuantity(product.id, -1)}
              aria-label={t.decrease}
              className="grid h-full w-11 place-items-center rounded-l-xl text-brand-text hover:bg-primary/8 active:scale-95"
            >
              <Minus className="size-4" />
            </button>
            <span className="price text-[0.95rem] font-semibold" aria-live="polite">
              {inCart.quantity} <span className="sr-only">{t.inCart}</span>
            </span>
            <button
              type="button"
              onClick={() => changeQuantity(product.id, 1)}
              disabled={inCart.quantity >= product.stock}
              aria-label={t.increase}
              className="grid h-full w-11 place-items-center rounded-r-xl text-brand-text hover:bg-primary/8 active:scale-95 disabled:opacity-35"
            >
              <Plus className="size-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div key="add" {...swap} className="w-full">
            <Button
              onClick={(e) => {
                flyToCart(e.currentTarget);
                addToCart(product);
                toast.success(t.added, {
                  description: tx.title(product.id, product.title),
                  action: { label: t.undo, onClick: () => removeFromCart(product.id) },
                });
              }}
              className={`w-full gap-2 rounded-xl font-semibold active:scale-[0.98] ${h}`}
            >
              <ShoppingBag className="size-[18px]" />
              {t.addToCart}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
