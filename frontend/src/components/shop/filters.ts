// Filtr va saralash brauzerda ishlaydi: API.md dagi GET /products faqat category va search'ni biladi.
// Holat URL'da turadi, shuning uchun mahsulotdan "orqaga" qaytganda filtr joyida qoladi.
import type { ShopProduct } from "@/lib/shop-data";

export const SORTS = ["default", "cheap", "expensive", "rating", "discount"] as const;
export type Sort = (typeof SORTS)[number];

export interface Filters {
  min: number | null;
  max: number | null;
  sellers: number[];
  rating: number | null;
  sale: boolean;
  stock: boolean;
  sort: Sort;
}

export const NO_FILTERS: Filters = { min: null, max: null, sellers: [], rating: null, sale: false, stock: false, sort: "default" };
const KEYS = ["min", "max", "seller", "rating", "sale", "stock", "sort"];

const num = (s: string | null) => (s && Number(s) > 0 ? Number(s) : null);

export function parseFilters(q: URLSearchParams): Filters {
  const sort = q.get("sort") as Sort;
  return {
    min: num(q.get("min")),
    max: num(q.get("max")),
    sellers: (q.get("seller") ?? "").split(",").map(Number).filter((n) => n > 0),
    rating: num(q.get("rating")),
    sale: q.get("sale") === "1",
    stock: q.get("stock") === "1",
    sort: SORTS.includes(sort) ? sort : "default",
  };
}

/** Toifa va qidiruvga tegmay, faqat filtr qismini almashtiradi. */
export function filtersToQuery(current: string, f: Filters): string {
  const q = new URLSearchParams(current);
  KEYS.forEach((k) => q.delete(k));
  if (f.min) q.set("min", String(f.min));
  if (f.max) q.set("max", String(f.max));
  if (f.sellers.length) q.set("seller", f.sellers.join(","));
  if (f.rating) q.set("rating", String(f.rating));
  if (f.sale) q.set("sale", "1");
  if (f.stock) q.set("stock", "1");
  if (f.sort !== "default") q.set("sort", f.sort);
  return q.toString();
}

/** Saralash hisobga kirmaydi: u mahsulotni yashirmaydi. */
export const countActive = (f: Filters) =>
  Number(Boolean(f.min || f.max)) + f.sellers.length + Number(Boolean(f.rating)) + Number(f.sale) + Number(f.stock);

const COMPARE: Record<Exclude<Sort, "default">, (a: ShopProduct, b: ShopProduct) => number> = {
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  discount: (a, b) => (b.discount ?? 0) - (a.discount ?? 0),
};

export function applyFilters(products: ShopProduct[], f: Filters): ShopProduct[] {
  const out = products.filter(
    (p) =>
      (!f.min || p.price >= f.min) &&
      (!f.max || p.price <= f.max) &&
      (!f.sellers.length || f.sellers.includes(p.seller.id)) &&
      (!f.rating || (p.rating ?? 0) >= f.rating) &&
      (!f.sale || Boolean(p.discount)) &&
      (!f.stock || p.stock > 0),
  );
  // "default" tartibni saqlaydi: qidiruvda eng mos natija birinchi turadi
  return f.sort === "default" ? out : out.sort(COMPARE[f.sort]);
}
