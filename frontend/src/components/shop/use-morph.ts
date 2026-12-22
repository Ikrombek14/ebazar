"use client";
// Karta rasmi mahsulot sahifasidagi katta rasmga "o'sib" o'tadi (React ViewTransition).
// Bitta mahsulot sahifada bir necha joyda turishi mumkin, nom esa yagona bo'lishi shart:
// shuning uchun nom faqat bosilgan kartaga beriladi.
import { useId, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { ShopProduct } from "@/lib/shop-data";

let source: { card: string; product: ShopProduct } | null = null;
let pending = false;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};

export const morphName = (id: number) => `photo-${id}`;

/** Kartada: [ViewTransition nomi, havola bosilganda chaqiriladigan funksiya]. */
export function useMorphSource(product: ShopProduct) {
  const card = useId();
  const on = useSyncExternalStore(subscribe, () => source?.card === card, () => false);
  const start = (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; // yangi oynada ochish
    source = { card, product };
    pending = true;
    // nom eski sahifa "suratga olinishidan" oldin DOM'da bo'lishi kerak
    flushSync(() => listeners.forEach((l) => l()));
  };
  return [on ? morphName(product.id) : undefined, start] as const;
}

/** Bosilgan mahsulot ma'lumoti allaqachon qo'lda: sahifa skeletsiz, birinchi kadrdayoq to'liq chiziladi. */
export const peekProduct = (id: string) => (source && String(source.product.id) === id ? source.product : undefined);

/** Hozirgina bosilgan karta; boshqa havola bilan kelinganda "" (eski mahsulot ko'rinib qolmasin). */
export const clickedId = () => (pending && source ? String(source.product.id) : "");

export const isMorphing = () => pending;
export const endMorph = () => {
  pending = false;
};
