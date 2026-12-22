"use client";
// Namuna katalogining tarjimalari: catalog.json inglizcha, catalog-i18n.json — o'zbekcha va ruscha matnlar.
// Faqat NEXT_PUBLIC_USE_MOCK=true da ishlaydi: haqiqiy API'da sotuvchi yozgan matn o'zgarmasdan ko'rsatiladi.
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";

type CatalogText = {
  categories: Record<string, { ru: string; en: string }>;
  products: Record<string, { uz: [string, string]; ru: [string, string] }>;
};

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";
let data: CatalogText | null = null;
let pending: Promise<CatalogText> | null = null;
const listeners = new Set<() => void>();

/** shop-data katalog bilan birga chaqiradi — mahsulotlar chizilganda tarjima allaqachon tayyor bo'ladi. */
export function loadCatalogText(): Promise<CatalogText> {
  pending ??= import("./catalog-i18n.json").then((m) => {
    data = m.default as unknown as CatalogText;
    listeners.forEach((l) => l());
    return data;
  });
  return pending;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useCatalogText() {
  const { lang } = useT();
  useEffect(() => {
    if (USE_MOCK) loadCatalogText().catch(() => {});
  }, []);
  const d = useSyncExternalStore(subscribe, () => data, () => null);

  return useMemo(() => {
    const product = (id: number) => (USE_MOCK && d && lang !== "en" ? d.products[id]?.[lang] : undefined);
    return {
      title: (id: number, fallback: string) => product(id)?.[0] || fallback,
      desc: (id: number, fallback: string) => product(id)?.[1] || fallback,
      cat: (id: number, fallback: string) =>
        (USE_MOCK && d && lang !== "uz" ? d.categories[id]?.[lang] : undefined) || fallback,
    };
  }, [d, lang]);
}
